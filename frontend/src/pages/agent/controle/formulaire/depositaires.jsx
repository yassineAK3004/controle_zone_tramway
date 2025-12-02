import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import AgentLayout from "@components/AgentLayout";
import { fetchWithAuth } from "@/utils/fetchWithAuth";  // <-- importer fetchWithAuth

export default function FormulaireDepositaire() {
  const router = useRouter();
  const { id, ligne } = router.query;
  const [formData, setFormData] = useState(null);
  const [cbe, setCbe] = useState("");
  const [description, setDescription] = useState("");
  const [dateControle, setDateControle] = useState("");

  const defaultField = () => ({ conformite: "", commentaire: "" });

  useEffect(() => {
    const now = new Date().toISOString().slice(0, 16);
    setDateControle(now);
    setFormData({
      equipement_vente: defaultField(),
      etat_stock: {
        bsc: defaultField(),
        csc_abo_perso: defaultField(),
        csc_abo_etudiant: defaultField(),
      },
    });
  }, []);

  const updateField = (path, key, value) => {
    setFormData((prev) => {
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
      const res = await fetchWithAuth(`${process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000"}/api/agent/enregistrer-controle/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          // Authorization ajouté automatiquement par fetchWithAuth
        },
        body: JSON.stringify({
          zone_type: "depositaire",
          zone_id: id,
          resultat_json: { ...formData, cbe },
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
              onChange={(e) => updateField(path, "conformite", e.target.value)}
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
              onChange={(e) => updateField(path, "commentaire", e.target.value)}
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
        <div className="d-flex align-items-center justify-content-between mb-4">
          <h3 className="mb-0 text-primary">Contrôle du dépositaire</h3>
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

        <h5 className="text-secondary">État de l'équipement de Vente : TPV / TPVS</h5>
        {renderField("Conformité et commentaire", "equipement_vente")}

        <h5 className="text-secondary mt-4">État du stock BSC / CSC</h5>
        <p className="fst-italic small">Nombre approximatif actuel du stock</p>
        {renderField("BSC", ["etat_stock", "bsc"])}
        {renderField("CSC Abo personnalisé", ["etat_stock", "csc_abo_perso"])}
        {renderField("CSC Abo Étudiant", ["etat_stock", "csc_abo_etudiant"])}

        <div className="mb-3 mt-4">
          <label className="form-label fw-bold">CBE</label>
          <input
            type="text"
            className="form-control"
            placeholder="Saisissez la valeur CBE"
            value={cbe}
            onChange={(e) => setCbe(e.target.value)}
            required
          />
        </div>

        <div className="mb-3 mt-4">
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

FormulaireDepositaire.getLayout = function getLayout(page) {
  return <AgentLayout>{page}</AgentLayout>;
};
