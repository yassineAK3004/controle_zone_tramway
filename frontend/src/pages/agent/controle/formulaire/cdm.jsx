import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import AgentLayout from "@/components/AgentLayout";
import { fetchWithAuth } from "@/utils/fetchWithAuth";  // <-- import fetchWithAuth

export default function FormulaireCDMCDR() {
  const router = useRouter();
  const { id } = router.query;

  const [formData, setFormData] = useState({});
  const [commentaires, setCommentaires] = useState({});
  const [description, setDescription] = useState("");
  const [dateControle, setDateControle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const now = new Date().toISOString().slice(0, 16);
    setDateControle(now);
  }, []);

  const groupes = [
    {
      key: "hygiene",
      titre: "Hygiène, Propreté et Rangement",
      criteres: [
        "Rangement de la zone",
        "Nettoyage effectué",
        "État général du sol et des murs",
        "État des postes d'appâtage",
        "État de l'affichage (QSE, etc.)",
      ],
    },
    {
      key: "sst",
      titre: "Santé et Sécurité au Travail (SST)",
      criteres: [
        "Moyens de lutte contre l'incendie",
        "Conformité des outils de travail",
        "Conformité des installations",
        "État et utilisation des EPI et EPC",
        "Gestion des produits chimiques",
      ],
    },
    {
      key: "environnement",
      titre: "Environnement",
      criteres: [
        "Gestion des déchets",
        "État du réseau d'assainissement",
        "Maîtrise des déversements",
        "Gestion des énergies",
        "Nuisances (olfactives, sonores, etc.)",
      ],
    },
  ];

  const handleChange = (section, critere, value) => {
    setFormData((prev) => ({ ...prev, [`${section}-${critere}`]: value }));
  };

  const handleCommentChange = (section, critere, value) => {
    setCommentaires((prev) => ({ ...prev, [`${section}-${critere}`]: value }));
  };

  const calculateScore = (criteres, sectionKey) => {
    const conformes = criteres.filter(
      (c) => formData[`${sectionKey}-${c}`] === "Conforme"
    ).length;
    const nonConformes = criteres.filter(
      (c) => formData[`${sectionKey}-${c}`] === "Non Conforme"
    ).length;
    const total = conformes + nonConformes;
    return total === 0 ? 0 : Math.round((conformes / total) * 100);
  };

  const getConformiteLabel = (score) => {
    if (score >= 80) return "✅ Conforme";
    if (score >= 50) return "⚠️ Non Conforme (Mineure)";
    return "❌ Non Conforme (Majeure)";
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "text-success";
    if (score >= 50) return "text-warning";
    return "text-danger";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const objetImbrique = {};
      groupes.forEach((groupe) => {
        objetImbrique[groupe.titre] = {};
        groupe.criteres.forEach((critere) => {
          const key = `${groupe.key}-${critere}`;
          objetImbrique[groupe.titre][critere] = {
            conformite: formData[key] || "",
            commentaire: commentaires[key] || "",
          };
        });
      });

      // Utilisation de fetchWithAuth ici
      const res = await fetchWithAuth("http://localhost:8000/api/agent/enregistrer-controle/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          // Pas besoin d'Authorization ici, fetchWithAuth l'ajoute
        },
        body: JSON.stringify({
          zone_type: "cdm",
          zone_id: id,
          date_heure_controle: dateControle,
          resultat_json: objetImbrique,
          description,
          date_controle: dateControle,
        }),
      });

      if (res.ok) {
        alert("Contrôle enregistré avec succès !");
        router.push("/agent/controle/mesControles");
      } else {
        const data = await res.json();
        setError(data.error || data.detail || "Erreur lors de l'enregistrement");
      }
    } catch (err) {
      setError("Erreur réseau ou serveur.");
    } finally {
      setLoading(false);
    }
  };

  const totalConformes = Object.values(formData).filter((v) => v === "Conforme").length;
  const totalNonConformes = Object.values(formData).filter((v) => v === "Non Conforme").length;
  const total = totalConformes + totalNonConformes;
  const globalScore = total === 0 ? 0 : Math.round((totalConformes / total) * 100);

  return (
    <div className="container p-0" style={{ maxWidth: "900px" }}>
      <form onSubmit={handleSubmit} className="p-4 bg-white rounded shadow-sm">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h3 className="mb-0 text-primary">Contrôle CDM</h3>
          <button type="button" className="btn btn-secondary" onClick={() => router.back()}>
            ← Retour
          </button>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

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

        {groupes.map((groupe, i) => {
          const sectionScore = calculateScore(groupe.criteres, groupe.key);
          return (
            <div className="card mb-4 shadow-sm" key={i}>
              <div className="card-header fw-bold bg-light d-flex justify-content-between">
                <span>{groupe.titre}</span>
                <span className={getScoreColor(sectionScore)}>
                  {sectionScore}% – {getConformiteLabel(sectionScore)}
                </span>
              </div>
              <div className="card-body">
                {groupe.criteres.map((critere, j) => {
                  const key = `${groupe.key}-${critere}`;
                  return (
                    <div className="mb-3" key={j}>
                      <label className="form-label fw-semibold">
                        {i + 1}.{j + 1} - {critere}
                      </label>
                      <div className="row mb-2">
                        <div className="col-md-4">
                          <select
                            className="form-select"
                            value={formData[key] || ""}
                            onChange={(e) => handleChange(groupe.key, critere, e.target.value)}
                            required
                          >
                            <option value="">Choisir</option>
                            <option value="Conforme">Conforme</option>
                            <option value="Non Conforme">Non Conforme</option>
                            <option value="Non Attribué">Non Attribué</option>
                          </select>
                        </div>
                        <div className="col-md-8">
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Commentaire (facultatif)"
                            value={commentaires[key] || ""}
                            onChange={(e) => handleCommentChange(groupe.key, critere, e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}

                <div className="progress mt-4" style={{ height: "20px" }}>
                  <div
                    className={`progress-bar ${getScoreColor(sectionScore).replace("text-", "bg-")}`}
                    style={{ width: `${sectionScore}%` }}
                  >
                    {sectionScore}%
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        <div className="card shadow-sm mb-4">
          <div className="card-body">
            <h5 className="card-title">🧮 Synthèse Globale</h5>
            <p className={`fw-bold ${getScoreColor(globalScore)}`}>
              Score Global : {globalScore}% – {getConformiteLabel(globalScore)}
            </p>
            <p className="fw-bold text-danger">Critères non conformes :</p>
            <ul>
              {Object.entries(formData).map(([key, val]) =>
                val === "Non Conforme" ? <li key={key}>{key.replace("-", ": ")}</li> : null
              )}
            </ul>
          </div>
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
            {loading ? "Enregistrement..." : "Soumettre"}
          </button>
        </div>
      </form>
    </div>
  );
}

FormulaireCDMCDR.getLayout = function getLayout(page) {
  return <AgentLayout>{page}</AgentLayout>;
};
