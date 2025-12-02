# controle/serializers.py
from rest_framework import serializers


from .models import (
    Utilisateur, AgentDeControle, Ligne, Station, Rame,
    CDM, CDR, Agence, Depositaire,
    LigneRame, Controle
)

class UtilisateurSerializer(serializers.ModelSerializer):
    class Meta:
        model = Utilisateur
        fields = ['id', 'nom', 'prenom', 'email', 'role']

class AgentDeControleSerializer(serializers.ModelSerializer):
    utilisateur = UtilisateurSerializer(read_only=True)

    class Meta:
        model = AgentDeControle
        fields = ['id', 'utilisateur', 'specialite'] 

class LigneSerializer(serializers.ModelSerializer):
    class Meta:
        model = Ligne
        fields = '__all__'

class StationSerializer(serializers.ModelSerializer):
    ligne = LigneSerializer()

    class Meta:
        model = Station
        fields = '__all__'

class RameSerializer(serializers.ModelSerializer):
    class Meta:
        model = Rame
        fields = '__all__'

class CDMSerializer(serializers.ModelSerializer):
    class Meta:
        model = CDM
        fields = '__all__'

class CDRSerializer(serializers.ModelSerializer):
    class Meta:
        model = CDR
        fields = '__all__'

class AgenceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Agence
        fields = '__all__'

class DepositaireSerializer(serializers.ModelSerializer):
    ligne_nom = serializers.CharField(source='ligne.nom', read_only=True)

    class Meta:
        model = Depositaire
        fields = ['id', 'nom', 'adresse', 'ligne', 'ligne_nom']
 

class LigneRameSerializer(serializers.ModelSerializer):
    ligne = LigneSerializer()
    rame = RameSerializer()

    class Meta:
        model = LigneRame
        fields = '__all__'

class ControleSerializer(serializers.ModelSerializer):
    agent = AgentDeControleSerializer()
    ligne = LigneSerializer()

    class Meta:
        model = Controle
        fields = '__all__'


class ControleDetailSerializer(serializers.ModelSerializer):
    agent_nom = serializers.SerializerMethodField()
    zone_nom = serializers.SerializerMethodField()
    resultat_json = serializers.SerializerMethodField()  # convertit la chaîne JSON en dict

    class Meta:
        model = Controle
        fields = [
            'id', 'zone_type', 'zone_id', 'd_et_h_de_controle',
            'agent_nom', 'zone_nom', 'description', 'resultat_json'
        ]

    def get_agent_nom(self, obj):
        return f"{obj.agent.utilisateur.prenom} {obj.agent.utilisateur.nom}"

    def get_zone_nom(self, obj):
        zone_type = obj.zone_type.lower()
        zone_id = obj.zone_id
        try:
            if zone_type == 'rame':
                rame = Rame.objects.get(id=zone_id)
                numero = getattr(rame, 'numero', str(rame))

                from controle.models import LigneRame
                ligne_rame = LigneRame.objects.filter(rame=rame).select_related('ligne').first()

                if ligne_rame and ligne_rame.ligne:
                    nom_ligne = ligne_rame.ligne.nom
                    return f"{numero} ({nom_ligne})"
                else:
                    return f"{numero}"  # juste le numéro si pas de ligne

            elif zone_type == 'agence':
                zone = Agence.objects.get(id=zone_id)
                return str(zone)
            elif zone_type == 'cdm':
                zone = CDM.objects.get(id=zone_id)
                return str(zone)
            elif zone_type == 'cdr':
                zone = CDR.objects.get(id=zone_id)
                return str(zone)
            elif zone_type == 'depositaire':
                zone = Depositaire.objects.get(id=zone_id)
                return str(zone)
            elif zone_type == 'station':
                zone = Station.objects.get(id=zone_id)
                return str(zone)
            else:
                return f"{zone_type} #{zone_id}"
        except Exception:
            return f"{zone_type} #{zone_id}"
 

    def get_resultat_json(self, obj):
        import json
        try:
            return json.loads(obj.resultat_json)
        except Exception:
            return {}
 