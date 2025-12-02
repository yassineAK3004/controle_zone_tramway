import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import AdminLayout from '@/components/AdminLayout';
import { fetchWithAuth } from '@/utils/fetchWithAuth';

export default function RapportsControlesAdmin() {
  const [controles, setControles] = useState([]);
  const [zoneType, setZoneType] = useState('');
  const [agent, setAgent] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const BACKEND = 'http://localhost:8000';

  useEffect(() => {
    fetchWithAuth(`${BACKEND}/api/admin/agents/`)
      .then((res) => res.json())
      .then(setAgents)
      .catch(() => setAgents([]));
  }, []);

  useEffect(() => {
    fetchControles();
  }, [zoneType, agent, dateFrom, dateTo]);

  const fetchControles = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (zoneType) params.append('zone_type', zoneType);
    if (agent) params.append('agent_id', agent);
    if (dateFrom) params.append('date_debut', dateFrom);
    if (dateTo) params.append('date_fin', dateTo);

    fetchWithAuth(`${BACKEND}/api/admin/controles/?${params.toString()}`)
      .then((res) => res.json())
      .then(setControles)
      .catch(() => setControles([]))
      .finally(() => setLoading(false));
  };

  const handleConsulter = (id) => {
    router.push(`/admin/controle/${id}`);
  };

  const handleSupprimer = async (id) => {
    const confirmDelete = confirm("Voulez-vous vraiment supprimer ce contrôle ?");
    if (!confirmDelete) return;

    try {
      const res = await fetchWithAuth(`${BACKEND}/api/admin/controles/${id}/`, {
        method: 'DELETE',
      });

      if (res.ok) {
        setControles(prev => prev.filter(c => c.id !== id));
        alert('Contrôle supprimé avec succès.');
      } else {
        alert('Erreur lors de la suppression.');
      }
    } catch (err) {
      alert('Erreur serveur lors de la suppression.');
    }
  };

  const resetFilters = () => {
    setZoneType('');
    setAgent('');
    setDateFrom('');
    setDateTo('');
  };

  const getBorderColor = (type) => {
    const map = {
      agence: 'primary',
      cdm: 'success',
      cdr: 'info',
      station: 'warning',
      rame: 'danger',
      depositaire: 'secondary',
    };
    return map[type?.toLowerCase()] || 'dark';
  };

  const handleExportExcel = async () => {
    const params = new URLSearchParams();
    if (zoneType) params.append('zone_type', zoneType);
    if (agent) params.append('agent_id', agent);
    if (dateFrom) params.append('date_debut', dateFrom);
    if (dateTo) params.append('date_fin', dateTo);

    const url = `${BACKEND}/api/telecharger-excel/?${params.toString()}`;

    try {
      const res = await fetchWithAuth(url, { method: 'GET' });
      if (res.status === 401) {
        alert("Non autorisé : veuillez vous reconnecter.");
        return;
      }

      if (!res.ok) throw new Error(`Erreur ${res.status}`);

      const blob = await res.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = 'rapports_controles.xlsx';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      alert('Erreur export Excel : ' + error.message);
    }
  };

  return (
    <div className="container my-4">
      <h2 className="mb-4 text-primary fw-bold">📋 Rapports de Contrôle</h2>

      {/* Filtres */}
      <div className="card shadow-sm p-4 mb-4">
        <h5 className="mb-3 text-secondary fw-bold">🔍 Filtres de recherche</h5>
        <div className="row g-3 align-items-center">
          <div className="col-md-3">
            <label htmlFor="zoneTypeSelect" className="form-label fw-semibold">Type de zone</label>
            <select id="zoneTypeSelect" className="form-select" value={zoneType} onChange={(e) => setZoneType(e.target.value)}>
              <option value="">Tous les types</option>
              <option value="agence">Agence</option>
              <option value="cdm">CDM</option>
              <option value="cdr">CDR</option>
              <option value="station">Station</option>
              <option value="rame">Rame</option>
              <option value="depositaire">Dépositaire</option>
            </select>
          </div>
          <div className="col-md-3">
            <label htmlFor="agentSelect" className="form-label fw-semibold">Agent</label>
            <select id="agentSelect" className="form-select" value={agent} onChange={(e) => setAgent(e.target.value)}>
              <option value="">Tous les agents</option>
              {agents.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.utilisateur.prenom} {a.utilisateur.nom}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-3">
            <label htmlFor="dateFrom" className="form-label fw-semibold">Date début</label>
            <input id="dateFrom" type="date" className="form-control" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
          </div>
          <div className="col-md-3">
            <label htmlFor="dateTo" className="form-label fw-semibold">Date fin</label>
            <input id="dateTo" type="date" className="form-control" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
          </div>

          <div className="col-12 d-flex justify-content-end">
            <button className="btn btn-outline-secondary btn-sm mt-3 me-2" onClick={resetFilters}>♻️ Réinitialiser</button>
            <button className="btn btn-success btn-sm mt-3" onClick={handleExportExcel}>📤 Exporter Excel</button>
          </div>
        </div>
      </div>

      {/* Résumé */}
      <div className="bg-light rounded px-4 py-3 d-flex justify-content-between align-items-center mb-4 border">
        <span><strong>🧾 Total :</strong> {controles.length} rapport(s)</span>
        {zoneType && <span><strong>Zone :</strong> {zoneType}</span>}
        {agent && (
          <span>
            <strong>Agent :</strong> {agents.find((a) => a.id === parseInt(agent))?.utilisateur?.prenom}
          </span>
        )}
      </div>

      {/* Résultats */}
      {loading ? (
        <div className="text-center my-5">
          <div className="spinner-border text-primary" role="status" />
          <div className="mt-2 text-muted">Chargement des rapports...</div>
        </div>
      ) : controles.length === 0 ? (
        <p className="text-center text-muted fst-italic my-5">Aucun rapport ne correspond aux critères sélectionnés.</p>
      ) : (
        <div className="row">
          {controles.map((controle) => {
            const borderColor = getBorderColor(controle.zone_type);
            return (
              <div className="col-md-6 mb-4" key={controle.id}>
                <div className={`card border-start border-4 border-${borderColor} shadow-sm h-100`}>
                  <div className="card-body px-4 py-3 d-flex flex-column">
                    <h5 className="card-title text-primary fw-bold">Zone : {controle.zone_nom}</h5>
                    <p className="mb-1 text-secondary small">
                      <strong>Type :</strong>{' '}
                      <span className="badge bg-primary">{controle.zone_type.toUpperCase()}</span>
                    </p>
                    <p className="mb-1 text-secondary small">
                      <strong>Agent :</strong> {controle.agent_prenom} {controle.agent_nom}
                    </p>
                    <p className="mb-2 text-secondary small">
                      <strong>Date :</strong>{' '}
                      {new Date(controle.date).toLocaleString('fr-FR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                    {['cdm', 'cdr'].includes(controle.zone_type.toLowerCase()) && controle.score !== null && (
                      <p className="mb-3">
                        <strong>Score :</strong>{' '}
                        <span className={
                          controle.score >= 80 ? 'text-success fw-bold' :
                          controle.score >= 50 ? 'text-warning fw-semibold' :
                          'text-danger fw-semibold'
                        }>
                          {controle.score.toFixed(1)}%
                        </span>
                      </p>
                    )}
                  </div>
                  <div className="card-footer bg-transparent border-0 mt-auto d-flex justify-content-between px-4 py-3">
                    <button className="btn btn-primary btn-sm fw-semibold" onClick={() => handleConsulter(controle.id)}>
                      👁️ Consulter
                    </button>
                    <a href={`${BACKEND}/api/telecharger-pdf/${controle.id}/`} target="_blank" rel="noreferrer" className="btn btn-outline-primary btn-sm fw-semibold">
                      📄 Voir PDF
                    </a>
                    <button className="btn btn-outline-danger btn-sm fw-semibold" onClick={() => handleSupprimer(controle.id)}>
                      🗑 Supprimer
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

RapportsControlesAdmin.getLayout = function getLayout(page) {
  return <AdminLayout>{page}</AdminLayout>;
};
