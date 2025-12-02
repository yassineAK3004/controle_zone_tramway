import React, { useEffect, useState } from 'react';
import AdminLayout from '@components/AdminLayout';
import { useRouter } from 'next/router';
import { fetchWithAuth } from '@/utils/fetchWithAuth';

export default function GererDepositaires() {
  const router = useRouter();

  const [depositaires, setDepositaires] = useState([]);
  const [lignes, setLignes] = useState([]);
  const [selectedLigne, setSelectedLigne] = useState('');
  const [token, setToken] = useState(null);

  useEffect(() => {
    const storedToken = localStorage.getItem('access');
    if (!storedToken) {
      router.push('/login');
      return;
    }
    setToken(storedToken);
  }, [router]);

  useEffect(() => {
    if (!token) return;
    fetchLignes();
    fetchDepositaires();
  }, [token]);

  const fetchLignes = async () => {
    try {
      const res = await fetchWithAuth('http://localhost:8000/api/lignes/');
      if (!res.ok) throw new Error('Erreur lors du chargement des lignes');
      const data = await res.json();
      setLignes(data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchDepositaires = async (ligneId = '') => {
    try {
      const url = ligneId
        ? `http://localhost:8000/api/depositaires/?ligne=${ligneId}`
        : 'http://localhost:8000/api/depositaires/';
      const res = await fetchWithAuth(url);
      if (!res.ok) throw new Error('Erreur lors du chargement des dépositaires');
      const data = await res.json();
      setDepositaires(data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleFiltrer = (e) => {
    const value = e.target.value;
    setSelectedLigne(value);
    fetchDepositaires(value);
  };

  const supprimerDepositaire = async (id) => {
    if (!window.confirm('Voulez-vous vraiment supprimer ce dépositaire ?')) return;
    try {
      const res = await fetchWithAuth(`http://localhost:8000/api/depositaires/supprimer/${id}/`, {
        method: 'DELETE',
      });
      if (res.status === 204) {
        setDepositaires(depositaires.filter((d) => d.id !== id));
      } else {
        const data = await res.json();
        alert(data.error || 'Erreur lors de la suppression.');
      }
    } catch (error) {
      alert('Erreur de suppression');
    }
  };

  return (
    <AdminLayout>
      <div className="container py-4" style={{ maxWidth: "900px" }}>
        <h3 className="mb-4 text-primary fw-bold">Gérer les dépositaires</h3>

        <div className="row align-items-center mb-4 gx-3 gy-2">
          <div className="col-md-7 col-12 d-flex align-items-center">
            <label htmlFor="filtreLigne" className="fw-bold me-3 mb-0" style={{ whiteSpace: 'nowrap' }}>
              Filtrer par ligne :
            </label>
            <select
              id="filtreLigne"
              className="form-select form-select-sm w-auto"
              value={selectedLigne}
              onChange={handleFiltrer}
            >
              <option value="">Toutes</option>
              {lignes.map((ligne) => (
                <option key={ligne.id} value={ligne.id}>
                  {ligne.nom}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-5 col-12 text-md-end text-center">
            <a
              href="/admin/ajouter-depositaire"
              className="btn btn-primary btn-sm"
              style={{ minWidth: '180px' }}
            >
              <i className="bi bi-plus-circle me-1"></i> Ajouter Dépositaire
            </a>
          </div>
        </div>

        <div className="table-responsive shadow-sm rounded" style={{ backgroundColor: "#fff" }}>
          <table className="table table-hover mb-0">
            <thead className="table-dark">
              <tr>
                <th>Nom</th>
                <th>Ligne</th>
                <th>Adresse</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {depositaires.length > 0 ? (
                depositaires.map((d) => (
                  <tr key={d.id}>
                    <td>{d.nom}</td>
                    <td>{d.ligne_nom}</td>
                    <td>{d.adresse}</td>
                    <td className="text-center">
                      <button
                        onClick={() => supprimerDepositaire(d.id)}
                        className="btn btn-sm btn-danger"
                        title="Supprimer"
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="text-center">
                    Aucun dépositaire trouvé.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
