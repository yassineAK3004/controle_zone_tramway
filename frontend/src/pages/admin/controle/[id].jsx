import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import AdminLayout from "@components/AdminLayout";
import "bootstrap-icons/font/bootstrap-icons.css";
import { fetchWithAuth } from "@/utils/fetchWithAuth";

export default function ControleDetail() {
  const router = useRouter();
  const { id } = router.query;
  const [controle, setControle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Supposons que tu stockes le rôle dans localStorage, adapte selon ta gestion d'authentification
  const userRole = typeof window !== "undefined" ? localStorage.getItem("role") : null;

  const estFeuilleConformite = (obj) =>
    obj && typeof obj === "object" && "conformite" in obj && "commentaire" in obj;

  const calculerScoreGlobal = (resultat) => {
    let conformes = 0;
    let total = 0;

    const parcourir = (obj) => {
      if (typeof obj !== "object" || obj === null) return;
      if (estFeuilleConformite(obj)) {
        if (obj.conformite === "Conforme" || obj.conformite === "Non Conforme") {
          total++;
          if (obj.conformite === "Conforme") conformes++;
        }
      } else {
        Object.values(obj).forEach(parcourir);
      }
    };

    parcourir(resultat);

    return total === 0 ? 0 : Math.round((conformes / total) * 100);
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "text-success";
    if (score >= 50) return "text-warning";
    return "text-danger";
  };

  const getConformiteLabel = (score) => {
    if (score >= 80) return "✅ Conforme";
    if (score >= 50) return "⚠️ Non Conforme (Mineure)";
    return "❌ Non Conforme (Majeure)";
  };

  useEffect(() => {
    if (!id) return;

    async function fetchControle() {
      try {
        const url =
          userRole === "admin"
            ? `http://localhost:8000/api/controles/${id}/`
            : `http://localhost:8000/api/agent/mes-controles/${id}/`;

        const res = await fetchWithAuth(url);

        if (!res.ok) {
          if (res.status === 401) {
            setError("Non autorisé. Veuillez vous reconnecter.");
            setLoading(false);
            return;
          }
          throw new Error("Erreur lors du chargement du contrôle");
        }

        const data = await res.json();
        setControle(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchControle();
  }, [id, userRole]);

  const renderRows = (data, level = 0) => {
    if (!data) return null;

    const feuillesEtGroupes = [];
    const solos = [];

    Object.entries(data).forEach(([key, val]) => {
      if (estFeuilleConformite(val)) {
        feuillesEtGroupes.push(
          <tr key={`feuille-${key}-${level}`}>
            <td style={{ paddingLeft: level * 20 }}>{key.replace(/_/g, " ")}</td>
            <td className="text-center">{val.conformite || "-"}</td>
            <td>{val.commentaire || "-"}</td>
          </tr>
        );
      } else if (
        typeof val === "string" ||
        typeof val === "number" ||
        val === null
      ) {
        solos.push(
          <tr
            key={`solo-${key}-${level}`}
            className="table-light"
            style={{ fontStyle: "italic", backgroundColor: "#f9f9f9" }}
          >
            <td style={{ paddingLeft: (level + 1) * 20 }}>
              <i className="bi bi-info-circle me-2 text-muted"></i>
              {key.replace(/_/g, " ")}
            </td>
            <td colSpan={2} style={{ fontWeight: "500" }}>
              {val === null || val === "" ? "-" : val.toString()}
            </td>
          </tr>
        );
      } else if (typeof val === "object") {
        feuillesEtGroupes.push(
          <tr
            key={`groupe-${key}-${level}`}
            className="table-secondary"
            style={{ fontWeight: "bold" }}
          >
            <td colSpan={3} style={{ paddingLeft: level * 20 }}>
              <i className="bi bi-folder-fill me-2"></i>
              {key.replace(/_/g, " ")}
            </td>
          </tr>
        );
        feuillesEtGroupes.push(...renderRows(val, level + 1));
      } else {
        solos.push(
          <tr
            key={`solo-inattendu-${key}-${level}`}
            className="table-light fst-italic"
          >
            <td style={{ paddingLeft: level * 20 }}>{key.replace(/_/g, " ")}</td>
            <td colSpan={2}>{val ? val.toString() : "-"}</td>
          </tr>
        );
      }
    });

    if (solos.length > 0) {
      feuillesEtGroupes.push(
        <tr
          key="titre-solo"
          className="table-info fw-bold text-center"
          style={{ fontSize: "1.1rem" }}
        >
          <td colSpan={3}>🗂️ Autres informations</td>
        </tr>
      );
      feuillesEtGroupes.push(...solos);
    }

    return feuillesEtGroupes;
  };

  if (loading)
    return (
      <AdminLayout>
        <p className="text-center mt-4">Chargement...</p>
      </AdminLayout>
    );
  if (error)
    return (
      <AdminLayout>
        <p className="text-danger text-center mt-4">Erreur : {error}</p>
      </AdminLayout>
    );
  if (!controle)
    return (
      <AdminLayout>
        <p className="text-center mt-4">Aucun contrôle trouvé</p>
      </AdminLayout>
    );

  const scoreGlobal =
    controle.zone_type === "cdm" || controle.zone_type === "cdr"
      ? calculerScoreGlobal(controle.resultat_json)
      : null;

  return (
    <AdminLayout>
      <div className="container mt-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="mb-0">Détail du contrôle #{controle.id}</h2>
          <button
            className="btn btn-outline-secondary"
            onClick={() => router.back()}
            aria-label="Retour"
          >
            <i className="bi bi-arrow-left me-2"></i>Retour
          </button>
        </div>

        <div className="card mb-4 shadow-sm">
          <div className="card-body">
            <h5 className="card-title">📝 Informations générales</h5>
            <p>
              <i className="bi bi-pin-map"></i>{" "}
              <strong>Type de zone :</strong> {controle.zone_type}
            </p>
            <p>
              <i className="bi bi-geo-alt-fill"></i>{" "}
              <strong>Nom de la zone :</strong> {controle.zone_nom}
            </p>
            <p>
              <i className="bi bi-clock"></i>{" "}
              <strong>Date & Heure :</strong>{" "}
              {new Date(controle.d_et_h_de_controle).toLocaleString()}
            </p>
            <p>
              <i className="bi bi-person-badge"></i>{" "}
              <strong>Agent :</strong> {controle.agent_nom}
            </p>
          </div>
        </div>

        {(controle.zone_type === "cdm" || controle.zone_type === "cdr") && (
          <div className="card mb-4 shadow-sm">
            <div className="card-body d-flex align-items-center justify-content-between">
              <h5 className="mb-0">🧮 Score global</h5>
              <div className={`fw-bold fs-4 ${getScoreColor(scoreGlobal)}`}>
                {scoreGlobal}% – {getConformiteLabel(scoreGlobal)}
              </div>
            </div>
          </div>
        )}

        <div className="card shadow-sm mb-4">
          <div className="card-body">
            <h5 className="card-title">
              <i className="bi bi-clipboard-check me-2"></i> Résultats du contrôle
            </h5>
            <div className="table-responsive mt-3">
              <table className="table table-bordered table-hover align-middle">
                <thead className="table-primary">
                  <tr>
                    <th>Point contrôlé</th>
                    <th>Conformité</th>
                    <th>Commentaire</th>
                  </tr>
                </thead>
                <tbody>{renderRows(controle.resultat_json)}</tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="card shadow-sm mb-3">
          <div className="card-body">
            <h5 className="card-title">🗒️ Commentaire global</h5>
            <p>{controle.description?.trim() || "Aucun commentaire"}</p>
          </div>
        </div>

        <a
          href={`http://localhost:8000/api/telecharger-pdf/${controle.id}/`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-outline-primary"
        >
          <i className="bi bi-file-earmark-pdf me-2"></i>Télécharger le PDF
        </a>
      </div>
    </AdminLayout>
  );
}
