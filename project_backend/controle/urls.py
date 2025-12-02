from django.urls import path
from controle.views.auth_views import LoginAPIView , CustomTokenRefreshView
from controle.views.admin_views import *
from controle.views.agent_views import *
from .views.views_pdf import generer_pdf_rapport
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView


urlpatterns = [
    # Auth Views
    path('login/', LoginAPIView.as_view()),
    # Admin Views
    path('admin/ajouter-agent/', AjouterAgentView.as_view()),
    path('admin/agents/', ListeAgentsView.as_view()),
    path("admin/modifier-agent/<int:pk>/", ModifierAgentView.as_view(), name="modifier-agent"),
    path("admin/supprimer-agent/<int:pk>/", SupprimerAgentView.as_view()),
    path('depositaires/', ListeDepositairesView.as_view(), name='liste_depositaires'),
    path('depositaires/supprimer/<int:pk>/', SupprimerDepositaireView.as_view(), name='supprimer_depositaire'),
    path('depositaires/ajouter/', AjouterDepositaireView.as_view(), name='ajouter_depositaire'),
    path('lignes/', ListeLignesView.as_view(), name='liste_lignes'),
    path('admin/controles/', ListeControlesView.as_view(), name='liste_controles'),
    path('change-password/', ChangePasswordView.as_view(), name='change-password'),
    path('telecharger-excel/', TelechargerExcelControleView.as_view(), name='exporter_excel'),
    path('admin/controles/<int:pk>/', SupprimerControleView.as_view()),
    path('admin/stats/controle-zones/', StatsControleZonesView.as_view(), name='stats-controle-zones'),



    # Agent Views
    path('agent/me/', agent_me, name='agent-me'),
    path('agent/zones-controle/', zones_controle),
    path('agent/ligne/<int:ligne_id>/sous-zones/', sous_zones_ligne),
    path('agent/enregistrer-controle/', enregistrer_controle, name='enregistrer-controle'),
    path('agent/mes-controles/', MesControlesAPIView.as_view(), name='mes-controles'), 
    path('agent/mes-controles/<int:controle_id>/', ControleDetailAPIView.as_view(), name='controle-detail'),
    path('agent/mes-controles/<int:controle_id>/supprimer/', supprimer_controle),

    # PDF Generation
    path('telecharger-pdf/<int:controle_id>/', generer_pdf_rapport, name='telecharger_pdf'), 

    # JWT Authentication
    path('token/refresh/', CustomTokenRefreshView.as_view(), name='token_refresh'), 


]
