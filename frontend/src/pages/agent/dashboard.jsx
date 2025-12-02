import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import AgentLayout from "@/components/AgentLayout";

export default function AgentDashboard() {
  const router = useRouter();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("access");
    if (!token) {
      router.push("/login");
    } else {
      setChecked(true);
    }
  }, [router]);

  if (!checked) return null;

  return (
    <div className="container mt-5">
      <div className="bg-white p-5 rounded shadow-sm mb-4">
        <h2 className="fw-bold mb-3">👋 Bienvenue, Agent</h2>
        <p className="text-muted fs-5">
          Votre mission est de superviser les opérations de terrain. Utilisez les raccourcis ci-dessous ou le menu à gauche pour démarrer.
        </p>
      </div>

      <div className="row g-4">
        {/* Bloc 1 - Nouveau contrôle */}
        <div className="col-md-6">
          <div className="card border-0 shadow-sm h-100 hover-zoom">
            <div className="card-body text-center">
              <i className="bi bi-clipboard-data fs-1 text-primary mb-3"></i>
              <h5 className="card-title">Nouveau contrôle</h5>
              <p className="card-text text-muted">Commencer un nouveau rapport de contrôle.</p>
              <button
                className="btn btn-outline-primary"
                onClick={() => router.push("/agent/controle")}
              >
                Démarrer
              </button>
            </div>
          </div>
        </div>

        {/* Bloc 2 - Mes rapports */}
        <div className="col-md-6">
          <div className="card border-0 shadow-sm h-100 hover-zoom">
            <div className="card-body text-center">
              <i className="bi bi-folder-check fs-1 text-success mb-3"></i>
              <h5 className="card-title">Mes rapports</h5>
              <p className="card-text text-muted">Consulter vos contrôles précédents.</p>
              <button
                className="btn btn-outline-success"
                onClick={() => router.push("/agent/controle/mesControles")}
              >
                Voir
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

AgentDashboard.getLayout = function getLayout(page) {
  return <AgentLayout>{page}</AgentLayout>;
};
