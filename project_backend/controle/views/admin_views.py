from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from controle.models import Utilisateur, AgentDeControle , Depositaire , Ligne , Controle
from controle.serializers import AgentDeControleSerializer, DepositaireSerializer, LigneSerializer , ControleSerializer
from django.contrib.auth.hashers import make_password
from rest_framework.permissions import IsAuthenticated
from rest_framework_simplejwt.authentication import JWTAuthentication
from django.db.models import Q
import json
from django.contrib.auth.password_validation import validate_password
from django.contrib.auth import get_user_model
import openpyxl
from openpyxl.styles import Font
from django.http import HttpResponse
from django.db.models import Count


class AjouterAgentView(APIView):
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]

    def post(self, request):
        data = request.data
        if data.get("password") != data.get("confirmPassword"):
            return Response({"error": "Les mots de passe ne correspondent pas"}, status=400)

        try:
            utilisateur = Utilisateur.objects.create_user(
                email=data.get("email"),
                nom=data.get("nom"),
                prenom=data.get("prenom"),
                role="agent",
                password=data.get("password")
            )
            
            AgentDeControle.objects.create(
                utilisateur=utilisateur,
                specialite=data.get("specialite")
            )
            
            return Response({"success": "Agent ajouté avec succès"}, status=201)

        except Exception as e:
            return Response({"error": str(e)}, status=500)



class ListeAgentsView(APIView):
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]

    def get(self, request):
        agents = AgentDeControle.objects.select_related("utilisateur").all()
        serializer = AgentDeControleSerializer(agents, many=True)
        return Response(serializer.data)

class ModifierAgentView(APIView):
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]

    def put(self, request, pk):
        try:
            agent = AgentDeControle.objects.get(pk=pk)
            utilisateur = agent.utilisateur

            utilisateur.nom = request.data.get("nom", utilisateur.nom)
            utilisateur.prenom = request.data.get("prenom", utilisateur.prenom)
            utilisateur.email = request.data.get("email", utilisateur.email)

            mdp = request.data.get("password", None)
            if mdp:
                utilisateur.set_password(mdp)

            agent.specialite = request.data.get("specialite", agent.specialite)

            utilisateur.save()
            agent.save()

            return Response({"success": "Agent modifié avec succès"}, status=200)

        except AgentDeControle.DoesNotExist:
            return Response({"error": "Agent non trouvé"}, status=404)
 
class SupprimerAgentView(APIView):
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        try:
            agent = AgentDeControle.objects.get(pk=pk)
            utilisateur = agent.utilisateur
            agent.delete()
            utilisateur.delete()
            return Response({"success": "Agent supprimé"}, status=204)
        except AgentDeControle.DoesNotExist:
            return Response({"error": "Agent non trouvé"}, status=404)
        



class AjouterDepositaireView(APIView):
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = DepositaireSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({"success": "Dépositaire ajouté avec succès"}, status=201)
        return Response(serializer.errors, status=400)


class ListeDepositairesView(APIView):
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]

    def get(self, request):
        ligne_id = request.query_params.get('ligne')
        if ligne_id:
            depositaires = Depositaire.objects.filter(ligne_id=ligne_id)
        else:
            depositaires = Depositaire.objects.all()
        serializer = DepositaireSerializer(depositaires, many=True)
        return Response(serializer.data)


class SupprimerDepositaireView(APIView):
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        try:
            depositaire = Depositaire.objects.get(pk=pk)
            depositaire.delete()
            return Response({"success": "Dépositaire supprimé"}, status=204)
        except Depositaire.DoesNotExist:
            return Response({"error": "Dépositaire non trouvé"}, status=404)
        

class ListeLignesView(APIView):
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]

    def get(self, request):
        lignes = Ligne.objects.all()
        serializer = LigneSerializer(lignes, many=True)
        return Response(serializer.data)        
    


class ListeControlesView(APIView):
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]

    def get(self, request):
        zone_type = request.query_params.get('zone_type')
        agent_id = request.query_params.get('agent_id')
        date_debut = request.query_params.get('date_debut')
        date_fin = request.query_params.get('date_fin')

        filtres = Q()
        if zone_type:
            filtres &= Q(zone_type=zone_type)
        if agent_id:
            filtres &= Q(agent_id=agent_id)
        if date_debut:
            filtres &= Q(d_et_h_de_controle__gte=date_debut)
        if date_fin:
            filtres &= Q(d_et_h_de_controle__lte=date_fin)

        controles = Controle.objects.filter(filtres).select_related('agent__utilisateur')
        result = []
        for controle in controles:
            agent = controle.agent.utilisateur

            # 💡 Cette fonction renvoie le vrai nom de la zone selon le type
            if hasattr(controle, 'get_zone_nom'):
                zone_nom = controle.get_zone_nom()
            else:
                zone_nom = f"Zone {controle.zone_id}"

            # Calcul score si nécessaire
            score = None
            if controle.zone_type.lower() in ["cdm", "cdr"]:
                try:
                    from controle.views.views_pdf import calculer_score_global
                    data=json.loads(controle.resultat_json)
                    score = calculer_score_global(data)
                except:
                    score = None

            result.append({
                "id": controle.id,
                "zone_type": controle.zone_type,
                "zone_nom": zone_nom,
                "agent_nom": agent.nom,
                "agent_prenom": agent.prenom,
                "date": controle.d_et_h_de_controle,
                "description": controle.description,
                "score": score,
            })

        return Response(result, status=200)
 




User = get_user_model()

class ChangePasswordView(APIView):
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user
        old_password = request.data.get('old_password')
        new_password = request.data.get('new_password')
        new_password2 = request.data.get('new_password2')

        if not old_password or not new_password or not new_password2:
            return Response({"detail": "Tous les champs sont requis."}, status=status.HTTP_400_BAD_REQUEST)

        if new_password != new_password2:
            return Response({"detail": "Les nouveaux mots de passe ne correspondent pas."}, status=status.HTTP_400_BAD_REQUEST)

        if not user.check_password(old_password):
            return Response({"detail": "L'ancien mot de passe est incorrect."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            validate_password(new_password, user=user)
        except Exception as e:
            # e.messages est une liste des erreurs de validation
            return Response({"detail": e.messages}, status=status.HTTP_400_BAD_REQUEST)

        user.set_password(new_password)
        user.save()
        return Response({"detail": "Mot de passe changé avec succès."}, status=status.HTTP_200_OK)





class TelechargerExcelControleView(APIView):
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # Récupérer les filtres dans les query params
        zone_type = request.query_params.get('zone_type')
        agent_id = request.query_params.get('agent_id')
        date_debut = request.query_params.get('date_debut')
        date_fin = request.query_params.get('date_fin')

        # Construire le filtre dynamique
        filtres = Q()
        if zone_type:
            filtres &= Q(zone_type=zone_type)
        if agent_id:
            filtres &= Q(agent_id=agent_id)
        if date_debut:
            filtres &= Q(d_et_h_de_controle__gte=date_debut)
        if date_fin:
            filtres &= Q(d_et_h_de_controle__lte=date_fin)

        # Charger les contrôles filtrés avec les relations utiles
        controles = Controle.objects.filter(filtres).select_related('agent__utilisateur')

        # Création du fichier Excel
        workbook = openpyxl.Workbook()
        sheet = workbook.active
        sheet.title = "Rapports de Contrôle"

        # En-têtes colonnes
        headers = [
            "ID",
            "Date & Heure",
            "Agent",
            "Type de Zone",
            "Nom de Zone",
            "Score",
            "Synthèse",
        ]
        sheet.append(headers)

        # Style gras pour les en-têtes
        for cell in sheet[1]:
            cell.font = Font(bold=True)

        # Remplissage des données
        for controle in controles:
            agent = controle.agent.utilisateur
            zone_nom = controle.get_zone_nom() if hasattr(controle, "get_zone_nom") else str(controle.zone)

            # Calcul du score si CDM ou CDR
            score = None
            if controle.zone_type.lower() in ["cdm", "cdr"]:
                try:
                    from controle.views.views_pdf import calculer_score_global
                    data = json.loads(controle.resultat_json)
                    score = calculer_score_global(data)
                except:
                    score = None

            sheet.append([
                controle.id,
                controle.d_et_h_de_controle.strftime("%Y-%m-%d %H:%M"),
                f"{agent.nom} {agent.prenom}",
                controle.zone_type,
                zone_nom,
                f"{score:.1f}%" if score is not None else "",
                controle.synthese if hasattr(controle, "synthese") else "",
            ])

        # Préparation de la réponse HTTP pour téléchargement
        response = HttpResponse(
            content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        )
        response['Content-Disposition'] = 'attachment; filename="rapports_controle.xlsx"'

        workbook.save(response)
        return response 
    

class SupprimerControleView(APIView):
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        try:
            controle = Controle.objects.get(pk=pk)
            controle.delete()
            return Response({"success": "Contrôle supprimé avec succès."}, status=status.HTTP_204_NO_CONTENT)
        except Controle.DoesNotExist:
            return Response({"error": "Contrôle introuvable."}, status=status.HTTP_404_NOT_FOUND)


class StatsControleZonesView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        total = Controle.objects.count()
        counts = Controle.objects.values('zone_type').annotate(nb=Count('id'))

        data = []
        for c in counts:
            percent = (c['nb'] / total * 100) if total > 0 else 0
            data.append({
                'zone': c['zone_type'].capitalize(),
                'percent': round(percent, 1),
            })

        return Response(data)