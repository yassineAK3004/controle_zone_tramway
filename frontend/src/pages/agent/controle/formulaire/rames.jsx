import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import AgentLayout from '../../../../components/AgentLayout';
import { fetchWithAuth } from "@/utils/fetchWithAuth";

export default function FormulaireRame() {
  const router = useRouter();
  const { id } = router.query; // id de la rame
  const [description, setDescription] = useState("");
  const [dateControle, setDateControle] = useState("");
  const [voie, setVoie] = useState("v1");
  const [lieu, setLieu] = useState("");

  const BACKEND = "http://localhost:8000";

  useEffect(() => {
    const now = new Date().toISOString().slice(0, 16);
    setDateControle(now);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!id) {
      alert("ID de la rame non disponible, veuillez patienter...");
      return;
    }
    try {
      const res = await fetchWithAuth(`${BACKEND}/api/agent/enregistrer-controle/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          zone_type: "rame",
          zone_id: id,
          resultat_json: { voie, lieu },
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

  return (
    <div className="container p-0" style={{ maxWidth: "900px" }}>
      <form onSubmit={handleSubmit} className="p-4 bg-white rounded shadow-sm">
        <div className="d-flex align-items-center justify-content-between mb-4">
          <h3 className="mb-0 text-primary">Contrôle de la Rame</h3>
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
            onChange={(e) => setDateControle(e.target.value)}
          />
        </div>

        <div className="mb-4">
          <label className="form-label fw-bold">Voie</label>
          <select
            className="form-select"
            value={voie}
            onChange={(e) => setVoie(e.target.value)}
            required
          >
            <option value="v1">Voie 1 (v1)</option>
            <option value="v2">Voie 2 (v2)</option>
          </select>
        </div>

        <div className="mb-4">
          <label className="form-label fw-bold">Lieu</label>
          <input
            type="text"
            className="form-control"
            value={lieu}
            onChange={(e) => setLieu(e.target.value)}
            placeholder="Saisir le lieu"
            required
          />
        </div>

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

FormulaireRame.getLayout = function getLayout(page) {
  return <AgentLayout>{page}</AgentLayout>;
};
