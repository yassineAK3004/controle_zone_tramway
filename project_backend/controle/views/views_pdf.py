import os
import json
from io import BytesIO
from django.conf import settings
from django.template.loader import get_template
from django.http import HttpResponse
from django.core.files.base import ContentFile
from xhtml2pdf import pisa

from controle.models import Controle, Agence, CDM, CDR, Station, Rame, Depositaire

def get_zone_nom(zone_type, zone_id):
    model_map = {
        "agence": Agence,
        "cdm": CDM,
        "cdr": CDR,
        "station": Station,
        "rame": Rame,
        "depositaire": Depositaire,
    }
    model = model_map.get(zone_type)
    if not model:
        return "Zone inconnue"
    try:
        instance = model.objects.get(id=zone_id)
        return getattr(instance, "nom", str(instance))
    except model.DoesNotExist:
        return "Zone introuvable"
    

def get_agent_nom_prenom(controle):
    agent = controle.agent
    if not agent:
        return None, None
    utilisateur = getattr(agent, 'utilisateur', None)
    if not utilisateur:
        return None, None
    nom = getattr(utilisateur, 'nom', '')
    prenom = getattr(utilisateur, 'prenom', '')
    return nom, prenom

def calculer_score_global(resultat):
    conformes = 0
    total = 0

    def parcourir(d):
        nonlocal conformes, total
        if isinstance(d, dict):
            for k, v in d.items():
                if isinstance(v, dict):
                    if 'conformite' in v:
                        valeur = v['conformite'].strip().lower()
                        if valeur != "non attribué":  # Ignorer ce cas
                            total += 1
                            if valeur == "conforme":
                                conformes += 1
                    else:
                        parcourir(v)

    parcourir(resultat)
    return round((conformes / total) * 100, 1) if total > 0 else 0
 



def generer_pdf_rapport(request, controle_id):
    try:
        controle = Controle.objects.get(id=controle_id)
    except Controle.DoesNotExist:
        return HttpResponse("Contrôle introuvable", status=404)

    zone_nom = get_zone_nom(controle.zone_type, controle.zone_id)

    try:
        resultat = json.loads(controle.resultat_json)
    except json.JSONDecodeError:
        return HttpResponse("Résultats de contrôle invalides", status=400)

    agent_nom = controle.agent.utilisateur.nom
    agent_prenom = controle.agent.utilisateur.prenom

    logo_path = os.path.join(settings.BASE_DIR, 'controle', 'static', 'logo_cstr.png')
    if not os.path.exists(logo_path):
        logo_path = ''

    score_global = 0
    if controle.zone_type.lower() in ["cdm", "cdr"]:
        score_global = calculer_score_global(resultat)

    context = {
        'controle': controle,
        'zone_nom': zone_nom,
        'resultat': resultat,
        'logo_path': logo_path,
        'agent_nom': agent_nom,
        'agent_prenom': agent_prenom,
        'score_global': score_global,
    }

    template = get_template('pdf/controle_generique.html')
    html = template.render(context)

    result = BytesIO()
    pisa_status = pisa.CreatePDF(html, dest=result)
    if pisa_status.err:
        return HttpResponse('Erreur lors de la génération du PDF', status=500)

    response = HttpResponse(result.getvalue(), content_type='application/pdf')
    response['Content-Disposition'] = f'inline; filename="rapport_{controle.zone_type}_{zone_nom}.pdf"'
    # Uncomment the next line if you want to force download instead of inline display and comment the above line
    # response['Content-Disposition'] = f'attachment; filename="rapport_{controle.zone_type}_{zone_nom}.pdf"'
    return response 