import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import AgentLayout from '../../../../components/AgentLayout';
import { fetchWithAuth } from "@/utils/fetchWithAuth";

export default function FormulaireAgence() {
  const router = useRouter();
  const { id } = router.query; // zone_id
  const [formData, setFormData] = useState(null);
  const [description, setDescription] = useState("");
  const [dateControle, setDateControle] = useState("");

  const BACKEND = "http://localhost:8000";

  const defaultField = () => ({ conformite: "", commentaire: "" });

  useEffect(() => {
    const now = new Date().toISOString().slice(0, 16);
    setDateControle(now);
    setFormData({
      etat_exterieur: defaultField(),
      etat_interieur: {
        extincteur: defaultField(),
        sanitaire: defaultField(),
        climatisation: defaultField()
      },
      accueil_agent_securite: defaultField(),
      file_attente: defaultField(),
      comportement_agents: defaultField(),
      nombre_agents_disponibles: defaultField(),
      formulaire_abonnement: defaultField(),
      archive: defaultField(),
      equipement_vente: defaultField(),
      paiement_carte_bancaire: defaultField(),
      etat_stock: {
        bsc: defaultField(),
        csc_abo_perso: defaultField(),
        csc_abo_etudiant: defaultField()
      }
    });
  }, []);

  const updateField = (path, key, value) => {
    setFormData(prev => {
      if (!prev) return prev;
      const updated = { ...prev };
      if (Array.isArray(path)) {
        updated[path[0]] = { ...updated[path[0]] };
        updated[path[0]][path[1]] = { ...updated[path[0]][path[1]] };
        updated[path[0]][path[1]][key] = value;
      } else {
        updated[path] = { ...updated[path] };
        updated[path][key] = value;
      }
      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!id) {
      alert("ID de la zone non disponible, veuillez patienter...");
      return;
    }
    try {
      const res = await fetchWithAuth(`${BACKEND}/api/agent/enregistrer-controle/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          zone_type: "agence", // <== important d'envoyer ce champ
          zone_id: id,
          resultat_json: formData,
          description,
          date_controle: dateControle,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        alert("Contrôle enregistré avec succès !");
        router.push("/agent/controle/mesControles");
      } else {
        alert(data.error || "Erreur lors de l'envoi");
      }
    } catch (error) {
      alert("Erreur réseau ou serveur : " + error.message);
    }
  };

  const renderField = (label, path) => {
    const field = Array.isArray(path)
      ? formData?.[path[0]]?.[path[1]]
      : formData?.[path];
    return (
      <div className="mb-3">
        <label className="form-label fw-bold">{label}</label>
        <div className="row">
          <div className="col-md-3 mb-2">
            <select
              className="form-select"
              value={field?.conformite || ""}
              onChange={(e) => updateField(path, 'conformite', e.target.value)}
              required
            >
              <option value="">Choisir</option>
              <option value="Conforme">Conforme</option>
              <option value="Non-conforme">Non-conforme</option>
            </select>
          </div>
          <div className="col-md-9">
            <input
              type="text"
              className="form-control"
              placeholder="Commentaire"
              value={field?.commentaire || ""}
              onChange={(e) => updateField(path, 'commentaire', e.target.value)}
            />
          </div>
        </div>
      </div>
    );
  };

  if (!formData) {
    return (
      <div className="container p-4" style={{ maxWidth: "900px" }}>
        Chargement...
      </div>
    );
  }

  return (
    <div className="container p-0" style={{ maxWidth: "900px" }}>
      <form onSubmit={handleSubmit} className="p-4 bg-white rounded shadow-sm">
        {/* Header avec titre + bouton dans le même cadre */}
        <div className="d-flex align-items-center justify-content-between mb-4">
          <h3 className="mb-0 text-primary">Contrôle de l'agence</h3>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => router.back()}
          >
            ← Retour
          </button>
        </div>

        <div className="mb-4">
          <label className="form-label">Date et Heure de contrôle</label>
          <input
            type="datetime-local"
            className="form-control"
            value={dateControle}
            //readOnly
            onChange={(e) => setDateControle(e.target.value)}
          />
        </div>

        {renderField("État Extérieur", "etat_exterieur")}

        <h5 className="text-secondary">État Intérieur</h5>
        {renderField("Extincteur", ["etat_interieur", "extincteur"])}
        {renderField("Sanitaire", ["etat_interieur", "sanitaire"])}
        {renderField("Climatisation", ["etat_interieur", "climatisation"])}

        {renderField("Accueil de l'agent de sécurité", "accueil_agent_securite")}
        {renderField("Gestion de la file d'attente", "file_attente")}
        {renderField("Comportement des agents", "comportement_agents")}
        {renderField("Nombre d'agents disponibles", "nombre_agents_disponibles")}
        {renderField("Formulaire Abonnement", "formulaire_abonnement")}
        {renderField("Archive", "archive")}
        {renderField("Équipement de Vente TPV/TPVS", "equipement_vente")}
        {renderField("Paiement par carte bancaire", "paiement_carte_bancaire")}

        <h5 className="text-secondary">État du Stock</h5>
        {renderField("BSC", ["etat_stock", "bsc"])}
        {renderField("CSC Abo personnalisé", ["etat_stock", "csc_abo_perso"])}
        {renderField("CSC Abo Étudiant", ["etat_stock", "csc_abo_etudiant"])}

        <div className="mb-3">
          <label className="form-label fw-bold">Commentaire global</label>
          <textarea
            className="form-control"
            rows="3"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Saisissez un commentaire global ici..."
          />
        </div>

        <div className="text-end">
          <button type="submit" className="btn btn-success">
            Soumettre
          </button>
        </div>
      </form>
    </div>
  );
}

FormulaireAgence.getLayout = function getLayout(page) {
  return <AgentLayout>{page}</AgentLayout>;
};
