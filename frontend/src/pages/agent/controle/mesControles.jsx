import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import AgentLayout from "../../../components/AgentLayout";
import { fetchWithAuth } from "@/utils/fetchWithAuth";

export default function MesControles() {
  const [controles, setControles] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchControles = async () => {
    try {
      const res = await fetchWithAuth("http://localhost:8000/api/agent/mes-controles/");
      if (!res.ok) throw new Error("Erreur de chargement");
      const data = await res.json();
      setControles(data);
    } catch (error) {
      alert("Erreur lors du chargement des contrôles");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchControles();
  }, []);

  const handleConsulter = (id) => {
    router.push(`/agent/controle/${id}`);
  };

  const handleSupprimer = async (id) => {
    const confirm = window.confirm("Êtes-vous sûr de vouloir supprimer ce contrôle ?");
    if (!confirm) return;

    try {
      const res = await fetchWithAuth(`http://localhost:8000/api/agent/mes-controles/${id}/supprimer/`, {
        method: "DELETE",
      });

      if (res.status === 204) {
        setControles((prev) => prev.filter((c) => c.id !== id));
      } else {
        const errorData = await res.json();
        alert("Erreur : " + (errorData.error || errorData.detail || "Suppression impossible"));
      }
    } catch (err) {
      alert("Erreur lors de la suppression");
    }
  };

  return (
    <div className="container-fluid py-4">
      <h3 className="mb-4 text-primary fw-bold text-center text-md-start">Mes contrôles</h3>

      {loading ? (
        <p className="text-center">Chargement...</p>
      ) : controles.length === 0 ? (
        <p className="text-center text-muted">Aucun contrôle trouvé.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead className="table-primary">
              <tr>
                <th scope="col">Zone</th>
                <th scope="col">Type</th>
                <th scope="col">Date de contrôle</th>
                <th scope="col" className="text-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody>
              {controles.map((controle) => (
                <tr key={controle.id}>
                  <td>{controle.zone_nom || "N/A"}</td>
                  <td>{controle.zone_type ? controle.zone_type.charAt(0).toUpperCase() + controle.zone_type.slice(1) : "N/A"}</td>
                  <td>{new Date(controle.d_et_h_de_controle).toLocaleString()}</td>
                  <td>
                    <div className="d-flex flex-column flex-md-row gap-2">
                      <button
                        className="btn btn-sm btn-primary"
                        onClick={() => handleConsulter(controle.id)}
                      >
                        Consulter
                      </button>
                      <a
                        href={`http://localhost:8000/api/telecharger-pdf/${controle.id}/`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-sm btn-success"
                      >
                        <i className="bi bi-file-earmark-pdf me-1"></i> PDF
                      </a>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleSupprimer(controle.id)}
                      >
                        Supprimer
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

MesControles.getLayout = function getLayout(page) {
  return <AgentLayout>{page}</AgentLayout>;
};
