import { useEffect, useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { useRouter } from "next/router";
import { fetchWithAuth } from "@/utils/fetchWithAuth"; 

export default function AgentsPage() {
  const router = useRouter();
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAgents = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await fetchWithAuth("http://localhost:8000/api/admin/agents/");
      if (!res.ok) throw new Error("Erreur lors du chargement des agents");
      const data = await res.json();

      if (Array.isArray(data)) {
        setAgents(data);
      } else {
        setError("Format inattendu des données reçues.");
      }
    } catch (err) {
      setError(err.message || "Erreur inconnue");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgents();
  }, []);

  const handleDelete = async (agentId) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cet agent ?")) return;

    try {
      const res = await fetchWithAuth(`http://localhost:8000/api/admin/supprimer-agent/${agentId}/`, {
        method: "DELETE",
      });

      if (res.status === 204) {
        fetchAgents();
      } else {
        const data = await res.json();
        alert(data.error || "Erreur lors de la suppression.");
      }
    } catch (err) {
      console.error("Erreur suppression :", err);
      alert("Erreur lors de la suppression.");
    }
  };

  const handleEdit = (agentId) => {
    router.push(`/admin/modifier-agent/${agentId}`);
  };

  if (loading) {
    return <div>Chargement...</div>;
  }

  if (error) {
    return <div className="alert alert-danger">{error}</div>;
  }

  return (
    <div className="container py-4" style={{ maxWidth: "900px" }}>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-center mb-4 gap-3">
        <h2 className="mb-0">Liste des Agents</h2>
        <button
          className="btn btn-primary"
          onClick={() => router.push("/admin/ajouter-agent")}
        >
          <i className="bi bi-plus-circle me-2"></i>Ajouter Agent
        </button>
      </div>

      <div className="table-responsive shadow-sm rounded" style={{ backgroundColor: "#fff" }}>
        <table className="table table-bordered table-hover mb-0">
          <thead className="table-dark">
            <tr>
              <th>Nom</th>
              <th>Prénom</th>
              <th>Email</th>
              <th>Spécialité</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {agents.length > 0 ? (
              agents.map((agent) => (
                <tr key={agent.id}>
                  <td>{agent.utilisateur.nom}</td>
                  <td>{agent.utilisateur.prenom}</td>
                  <td>{agent.utilisateur.email}</td>
                  <td>{agent.specialite}</td>
                  <td>
                    <button
                      className="btn btn-warning btn-sm me-2"
                      onClick={() => handleEdit(agent.id)}
                    >
                      Modifier
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(agent.id)}
                    >
                      Supprimer
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="text-center">
                  Aucun agent trouvé.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

AgentsPage.getLayout = function getLayout(page) {
  return <AdminLayout>{page}</AdminLayout>;
};
