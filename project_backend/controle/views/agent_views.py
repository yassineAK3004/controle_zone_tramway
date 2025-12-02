from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from django.utils import timezone
import json

from controle.models import Ligne, Station, Rame, Depositaire, Agence, CDM, CDR, Controle, AgentDeControle
from controle.serializers import (
    LigneSerializer, StationSerializer, RameSerializer, DepositaireSerializer,
    AgenceSerializer, CDMSerializer, CDRSerializer, ControleDetailSerializer
)

# 1. Récupération des zones principales
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def zones_controle(request):
    return Response({
        "lignes": LigneSerializer(Ligne.objects.all(), many=True).data,
        "agences": AgenceSerializer(Agence.objects.all(), many=True).data,
        "cdms": CDMSerializer(CDM.objects.all(), many=True).data,
        "cdrs": CDRSerializer(CDR.objects.all(), many=True).data,
    })

# 2. Récupération des sous-zones d'une ligne
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def sous_zones_ligne(request, ligne_id):
    stations = Station.objects.filter(ligne_id=ligne_id)
    rames = Rame.objects.filter(lignerame__ligne_id=ligne_id)
    depositaires = Depositaire.objects.filter(ligne_id=ligne_id)
    return Response({
        "stations": StationSerializer(stations, many=True).data,
        "rames": RameSerializer(rames, many=True).data,
        "depositaires": DepositaireSerializer(depositaires, many=True).data,
    })


 
 

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def agent_me(request):
    user = request.user
    try:
        agent = user.agentdecontrole
    except Exception:
        return Response({"error": "Agent introuvable."}, status=status.HTTP_404_NOT_FOUND)

    return Response({
        "nom": getattr(user, "nom", user.nom),
        "prenom": getattr(user, "prenom", user.prenom),
        "email": user.email,
        "specialite": agent.specialite,
    })

# enregistrement d'un contrôle

# 4. Enregistrement d’un contrôle générique (pour n’importe quelle zone)
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def enregistrer_controle(request):
    try:
        user = request.user
        agent = user.agentdecontrole

        data = request.data
        zone_type = data.get('zone_type', '').lower()
        zone_id = data.get('zone_id')
        resultat_json = data.get('resultat_json')
        description = data.get('description', '')

        zone_model_map = {
            'agence': Agence,
            'cdm': CDM,
            'cdr': CDR,
            'depositaire': Depositaire,
            'station': Station,
            'rame': Rame,
        }

        if zone_type not in zone_model_map:
            return Response({"error": "Type de zone invalide."}, status=400)

        ZoneModel = zone_model_map[zone_type]

        try:
            zone_instance = ZoneModel.objects.get(id=zone_id)
        except ZoneModel.DoesNotExist:
            return Response({"error": f"{zone_type.capitalize()} introuvable."}, status=404)

        # Récupération optionnelle de la ligne liée si applicable
        ligne = getattr(zone_instance, 'ligne', None)

        controle = Controle.objects.create(
            zone_type=zone_type,
            zone_id=zone_id,
            d_et_h_de_controle=data.get('date_controle') or timezone.now(),
            resultat_json=json.dumps(resultat_json),
            description=description,
            agent=agent,
            ligne=ligne if ligne else None
        )

        return Response({"message": f"Contrôle de {zone_type} enregistré avec succès.", "controle_id": controle.id}, status=201)

    except AttributeError:
        return Response({"error": "Agent non trouvé ou non authentifié."}, status=401)
    except Exception as e:
        return Response({"error": str(e)}, status=400)

# 5. Liste des contrôles de l’agent
from rest_framework.views import APIView

class MesControlesAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            agent = AgentDeControle.objects.get(utilisateur__email=request.user.email)
        except AgentDeControle.DoesNotExist:
            return Response({"error": "Agent non trouvé"}, status=404)
        
        controles = Controle.objects.filter(agent=agent).order_by('-d_et_h_de_controle')
        serializer = ControleDetailSerializer(controles, many=True)
        return Response(serializer.data) 
    
# 6. Détails d’un contrôle spécifique
class ControleDetailAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, controle_id):
        try:
            controle = Controle.objects.get(id=controle_id)
        except Controle.DoesNotExist:
            return Response({"error": "Contrôle non trouvé"}, status=status.HTTP_404_NOT_FOUND)

        # 👇 Si c'est un agent, il ne peut voir que ses propres contrôles
        if request.user.role == 'agent':
            try:
                agent = AgentDeControle.objects.get(utilisateur=request.user)
                if controle.agent != agent:
                    return Response({"error": "Accès non autorisé"}, status=status.HTTP_403_FORBIDDEN)
            except AgentDeControle.DoesNotExist:
                return Response({"error": "Agent non trouvé"}, status=status.HTTP_404_NOT_FOUND)

        # ✅ Admin ou agent autorisé
        serializer = ControleDetailSerializer(controle)
        return Response(serializer.data)
 
# 7. Suppression d’un contrôle
@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def supprimer_controle(request, controle_id):
    try:
        controle = Controle.objects.get(id=controle_id)

        # Vérifie si c’est l’agent qui a créé le contrôle
        if request.user.role == 'agent':
            try:
                agent = AgentDeControle.objects.get(utilisateur=request.user)
                if controle.agent != agent:
                    return Response({"error": "Accès non autorisé"}, status=status.HTTP_403_FORBIDDEN)
            except AgentDeControle.DoesNotExist:
                return Response({"error": "Agent introuvable"}, status=status.HTTP_404_NOT_FOUND)

        controle.delete()
        return Response({"message": "Contrôle supprimé avec succès"}, status=204)

    except Controle.DoesNotExist:
        return Response({"error": "Contrôle introuvable"}, status=404)
 