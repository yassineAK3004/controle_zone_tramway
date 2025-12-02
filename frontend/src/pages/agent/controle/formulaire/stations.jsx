import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import AgentLayout from "@components/AgentLayout";

export default function FormulaireStation() {
  const router = useRouter();
  const { id } = router.query; // zone_id
  const [formData, setFormData] = useState(null);
  const [description, setDescription] = useState("");
  const [dateControle, setDateControle] = useState("");

  const BACKEND = "http://localhost:8000";

  // Définition dynamique des sections et champs
  const sections = [
    {
      title: "1. Présence et Visibilité",
      fields: [
        { label: "Présence du chef de zone", key: "presence_chef_zone" },
        { label: "Tenue visible des agents", key: "tenue_agents_visible" },
        { label: "Moyens humains en station", key: "moyens_humains" },
      ],
    },
    {
      title: "2. Comportement des Agents",
      fields: [
        { label: "Contrôle des titres", key: "controle_titres" },
        { label: "Comportement des agents", key: "comportement_agents" },
        { label: "Intervention en cas de fraude", key: "intervention_fraude" },
        { label: "Validation en entrée/sortie", key: "validation_entree_sortie" },
        { label: "Embarquement / débarquement", key: "embarquement_debarquement" },
      ],
    },
    {
      title: "3. Sécurité & Billettique",
      fields: [
        { label: "Vérification des portillons", key: "portillons" },
        { label: "Vérification des DTT", key: "dtt" },
        { label: "Vérification des PMR", key: "pmr" },
        { label: "Hygiène", key: "hygiene" },
        { label: "Signalisation routière", key: "signalisation" },
      ],
    },
  ];

  // Initialise formData avec les clés de sections et champs
  useEffect(() => {
    const now = new Date().toISOString().slice(0, 16);
    setDateControle(now);

    const initialFormData = {};
    sections.forEach((section) => {
      section.fields.forEach(({ key }) => {
        initialFormData[key] = { conformite: "", commentaire: "" };
      });
    });
    setFormData(initialFormData);
  }, []);

  const updateField = (key, subKey, value) => {
    setFormData((prev) => {
      if (!prev) return prev;
      const updated = { ...prev };
      updated[key] = { ...updated[key], [subKey]: value };
      return updated;
    });
  };

  // Récupère la liste des champs non conformes avec commentaires
  const getNonConformes = () => {
    if (!formData) return [];
    const nonConformes = [];

    sections.forEach((section) => {
      section.fields.forEach(({ key, label }) => {
        const field = formData[key];
        if (field?.conformite === "Non-conforme") {
          nonConformes.push({
            section: section.title,
            label,
            commentaire: field.commentaire,
          });
        }
      });
    });

    return nonConformes;
  };

  const nonConformes = getNonConformes();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!id) {
      alert("ID de la zone non disponible, veuillez patienter...");
      return;
    }

    try {
      const token = localStorage.getItem("access");

      // Regrouper par section
      const regroupedFormData = {};
      sections.forEach((section) => {
        regroupedFormData[section.title] = {};
        section.fields.forEach(({ key }) => {
          regroupedFormData[section.title][key] = formData[key];
        });
      });

      const res = await fetch(`${BACKEND}/api/agent/enregistrer-controle/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          zone_type: "station",
          zone_id: id,
          resultat_json: regroupedFormData,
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

  const renderField = (label, key) => {
    const field = formData?.[key];
    return (
      <div className="mb-3" key={key}>
        <label className="form-label fw-bold">{label}</label>
        <div className="row">
          <div className="col-md-3 mb-2">
            <select
              className="form-select"
              value={field?.conformite || ""}
              onChange={(e) => updateField(key, "conformite", e.target.value)}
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
              onChange={(e) => updateField(key, "commentaire", e.target.value)}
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
          <h3 className="mb-0 text-primary">Contrôle de la station</h3>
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

        {/* Affichage dynamique des sections + champs */}
        {sections.map((section) => (
          <div key={section.title} className="mb-4">
            <h5 className="text-secondary">{section.title}</h5>
            {section.fields.map(({ label, key }) => renderField(label, key))}
          </div>
        ))}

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

        {/* Affichage des champs non conformes */}
        {nonConformes.length > 0 && (
          <div className="mb-4 border border-danger rounded p-3 bg-light">
            <h5 className="text-danger fw-bold mb-3">⚠️ Points Non-Conformes</h5>
            <ul className="list-group list-group-flush">
              {nonConformes.map(({ section, label, commentaire }, index) => (
                <li key={index} className="list-group-item">
                  <strong>{label}</strong> ({section})
                  {commentaire && (
                    <p className="mb-0 fst-italic text-muted">
                      Commentaire : {commentaire}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="text-end">
          <button type="submit" className="btn btn-success">
            Soumettre
          </button>
        </div>
      </form>
    </div>
  );
}

FormulaireStation.getLayout = function getLayout(page) {
  return <AgentLayout>{page}</AgentLayout>;
};
