import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import AdminLayout from "@/components/AdminLayout";

// Import Recharts
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#AA336A", "#8884d8"];

export default function Dashboard() {
  const router = useRouter();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("access");
    if (!token) {
      router.push("/login");
    } else {
      // Charger les stats de contrôles par zone
      fetch("http://localhost:8000/api/admin/stats/controle-zones/", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
        .then((res) => res.json())
        .then((json) => {
          // Exemple de json attendu :
          // [{ zone: 'Agence', percent: 25 }, { zone: 'CDM', percent: 15 }, ...]
          setData(json);
          setLoading(false);
        })
        .catch(() => {
          setData([]);
          setLoading(false);
        });
    }
  }, [router]);

  return (
    <div className="container mt-5">
      <div className="card shadow-sm p-4" style={{ borderRadius: "1rem" }}>
        <div className="d-flex align-items-center mb-3">
          <i className="bi bi-speedometer2 fs-3 text-primary me-2"></i>
          <h4 className="mb-0">Tableau de bord</h4>
        </div>

        <p className="text-muted">
          Bienvenue dans votre espace d’administration. Utilisez le menu à gauche pour gérer les agents, consulter les rapports ou suivre les opérations de contrôle.
        </p>

        <hr />

        <div className="row text-center mt-4">
          <div className="col-md-4 mb-3">
            <div className="bg-light rounded p-3 shadow-sm">
              <i className="bi bi-people-fill fs-2 text-success mb-2"></i>
              <h6>Gestion des Agents</h6>
              <p className="small text-muted">Ajouter, modifier ou supprimer les agents.</p>
            </div>
          </div>

          <div className="col-md-4 mb-3">
            <div className="bg-light rounded p-3 shadow-sm">
              <i className="bi bi-file-earmark-text fs-2 text-warning mb-2"></i>
              <h6>Rapports</h6>
              <p className="small text-muted">Consulter les rapports de contrôles effectués.</p>
            </div>
          </div>

          <div className="col-md-4 mb-3">
            <div className="bg-light rounded p-3 shadow-sm">
              <i className="bi bi-geo-alt-fill fs-2 text-danger mb-2"></i>
              <h6>Zones & Lignes</h6>
              <p className="small text-muted">Gérer les lignes, rames et lieux de contrôle.</p>
            </div>
          </div>
        </div>

        <hr />

        <h5 className="mb-3 text-center text-primary">Répartition des contrôles par zone</h5>

        {loading ? (
          <p className="text-center">Chargement des données...</p>
        ) : data.length === 0 ? (
          <p className="text-center text-muted fst-italic">Aucune donnée disponible.</p>
        ) : (
          <div style={{ width: "100%", height: 300 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={data}
                  dataKey="percent"
                  nameKey="zone"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={({ zone, percent }) => `${zone} (${percent}%)`}
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `${value}%`} />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}

Dashboard.getLayout = function getLayout(page) {
  return <AdminLayout>{page}</AdminLayout>;
};
