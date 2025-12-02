from django.db import models
from django.contrib.auth.hashers import make_password
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.utils import timezone

# ----------------------------------
# UTILISATEUR AVEC ROLE
# ----------------------------------
class UtilisateurManager(BaseUserManager):
    def create_user(self, email, nom, prenom, role, password=None):
        if not email:
            raise ValueError('L\'email doit être défini')
        email = self.normalize_email(email)
        user = self.model(email=email, nom=nom, prenom=prenom, role=role)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, nom, prenom, password):
        user = self.create_user(email, nom, prenom, role='admin', password=password)
        user.is_staff = True
        user.is_superuser = True
        user.save(using=self._db)
        return user

class Utilisateur(AbstractBaseUser, PermissionsMixin):
    ROLES = (
        ('admin', 'Administrateur'),
        ('agent', 'Agent de contrôle'),
    )
    email = models.EmailField(unique=True, max_length=191)
    nom = models.CharField(max_length=50)
    prenom = models.CharField(max_length=50)
    role = models.CharField(max_length=20, choices=ROLES)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)  # pour l’admin Django

    objects = UtilisateurManager()

    USERNAME_FIELD = 'email'    # champ pour login
    REQUIRED_FIELDS = ['nom', 'prenom']  # champs obligatoires à la création

    def __str__(self):
        return f"{self.prenom} {self.nom} ({self.role})" 

# ----------------------------------
# AGENT DE CONTRÔLE SPÉCIALISÉ
# ----------------------------------
class AgentDeControle(models.Model):
    utilisateur = models.OneToOneField(Utilisateur, on_delete=models.CASCADE)
    specialite = models.CharField(max_length=50, blank=True)

    def __str__(self):
        return f"{self.utilisateur} - {self.specialite}"

# ----------------------------------
# LIGNES (Tramway ou Bus)
# ----------------------------------
class Ligne(models.Model):
    nom = models.CharField(max_length=100)
    type = models.CharField(max_length=50)  # tramway / bus

    def __str__(self):
        return f"{self.nom} ({self.type})"

# ----------------------------------
# ZONES
# ----------------------------------
class Station(models.Model):
    nom = models.CharField(max_length=100)
    ligne = models.ForeignKey(Ligne, on_delete=models.CASCADE)  # 1 ligne --> N stations

    def __str__(self):
        return f"{self.nom} ({self.ligne.nom})"

class Rame(models.Model):
    num_serie = models.IntegerField()
    etat = models.BooleanField()  # True = bon état

    def __str__(self):
        return f"Rame {self.num_serie} - {'Bon état' if self.etat else 'Défectueuse'}"

class CDM(models.Model):
    nom = models.CharField(max_length=100)
    adresse = models.CharField(max_length=100)
    responsable = models.CharField(max_length=100)

    def __str__(self):
        return self.nom

class CDR(models.Model):
    nom = models.CharField(max_length=100)
    adresse = models.CharField(max_length=100)
    capacite = models.CharField(max_length=50)

    def __str__(self):
        return self.nom

class Agence(models.Model):
    nom = models.CharField(max_length=100)

    def __str__(self):
        return self.nom

class Depositaire(models.Model):
    nom = models.CharField(max_length=100)
    adresse = models.CharField(max_length=255, blank=True)
    ligne = models.ForeignKey(Ligne, on_delete=models.CASCADE)  # 1 ligne --> N dépositaires

    def __str__(self):
        return f"{self.nom} ({self.ligne.nom})"

# ----------------------------------
# ASSOCIATIONS ZONES - LIGNES (Rame seulement)
# ----------------------------------
class LigneRame(models.Model):
    ligne = models.ForeignKey(Ligne, on_delete=models.CASCADE)
    rame = models.ForeignKey(Rame, on_delete=models.CASCADE)

    def __str__(self):
        return f"{self.ligne.nom} - Rame {self.rame.num_serie}"

# ----------------------------------
# CONTROLES DES ZONES
# ----------------------------------
class Controle(models.Model):
    zone_type = models.CharField(max_length=50)  # "station", "rame", "cdm", etc.
    zone_id = models.IntegerField()  # ID correspondant dans la table concernée
    ligne = models.ForeignKey(Ligne, on_delete=models.SET_NULL, null=True, blank=True)
    agent = models.ForeignKey(AgentDeControle, on_delete=models.CASCADE)
    d_et_h_de_controle = models.DateTimeField(default=timezone.now)
    resultat_json = models.TextField()  # JSON des résultats du formulaire
    description = models.CharField(max_length=200)

    def __str__(self):
        return f"Contrôle {self.zone_type} #{self.zone_id} par {self.agent}"
    # Dans class Controle(models.Model):

    def get_zone_nom(self):
        from .models import Agence, CDM, CDR, Station, Rame, Depositaire
        try:
            if self.zone_type == "cdm":
                return CDM.objects.get(id=self.zone_id).nom
            elif self.zone_type == "cdr":
                return CDR.objects.get(id=self.zone_id).nom
            elif self.zone_type == "agence":
                return Agence.objects.get(id=self.zone_id).nom
            elif self.zone_type == "station":
                return Station.objects.get(id=self.zone_id).nom
            elif self.zone_type == "rame":
                return f"Rame {Rame.objects.get(id=self.zone_id).num_serie}"
            elif self.zone_type == "depositaire":
                return Depositaire.objects.get(id=self.zone_id).nom
            else:
                return "Zone inconnue"
        except Exception as e:
            return f"Zone {self.zone_id}"

 