import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import AgentLayout from '../../../components/AgentLayout';
import { fetchWithAuth } from '@/utils/fetchWithAuth';

export default function ControleIndex() {
  const [zones, setZones] = useState({});
  const [type, setType] = useState('');
  const [selection, setSelection] = useState('');
  const [sousZones, setSousZones] = useState({});
  const [sousType, setSousType] = useState('');
  const [sousSelection, setSousSelection] = useState('');
  const router = useRouter();

  const BACKEND = "http://localhost:8000";

  useEffect(() => {
    fetchWithAuth(`${BACKEND}/api/agent/zones-controle/`)
      .then(r => r.json())
      .then(setZones)
      .catch(err => console.error("Erreur chargement zones :", err));
  }, []);

  useEffect(() => {
    setSelection('');
    setSousType('');
    setSousSelection('');
  }, [type]);

  useEffect(() => {
    if (type === 'lignes' && selection) {
      fetchWithAuth(`${BACKEND}/api/agent/ligne/${selection}/sous-zones/`)
        .then(r => r.json())
        .then(setSousZones)
        .catch(err => console.error("Erreur chargement sous-zones :", err));
    }
  }, [selection, type]);

  const handleNext = () => {
    const query = new URLSearchParams({ type, id: selection });
    if (type === 'lignes') {
      query.set('subtype', sousType);
      query.set('subid', sousSelection);
    }
    router.push(`/agent/controle/formulaire?${query.toString()}`);
  };

  const types = [
    { key: 'lignes', label: 'Lignes', icon: '🚋' },
    { key: 'agences', label: 'Agences', icon: '🏢' },
    { key: 'cdms', label: 'CDM', icon: '🏭' },
    { key: 'cdrs', label: 'CDR', icon: '🏬' },
  ];

  return (
    <div style={{
      maxWidth: '900px',
      margin: 'auto',
      padding: '30px',
      backgroundColor: '#fff',
      borderRadius: '12px',
      boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
      fontFamily: '"Segoe UI", sans-serif'
    }}>
      <h2 style={{
        textAlign: 'center',
        marginBottom: '30px',
        color: '#2f3640',
        fontSize: '24px',
        fontWeight: 600
      }}>
        Sélectionner la zone de contrôle
      </h2>

      {/* Choix du type */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: '20px',
        marginBottom: '30px'
      }}>
        {types.map(t => (
          <div
            key={t.key}
            style={{
              width: '160px',
              border: type === t.key ? '2px solid #0d6efd' : '1px solid #ced4da',
              borderRadius: '10px',
              padding: '15px',
              textAlign: 'center',
              cursor: 'pointer',
              transition: '0.2s',
              backgroundColor: type === t.key ? '#e9eef7' : '#fff',
            }}
            onClick={() => setType(t.key)}
          >
            <div style={{ fontSize: '32px', marginBottom: '10px' }}>{t.icon}</div>
            <div style={{ fontWeight: 600, color: '#2f3640' }}>{t.label}</div>
          </div>
        ))}
      </div>

      {/* Choix de l'élément sélectionné */}
      {type && (
        <div style={{ marginBottom: '30px' }}>
          <h5 style={{ marginBottom: '15px', color: '#495057' }}>Choisir {type}</h5>
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '15px'
          }}>
            {zones[type]?.map(z => (
              <div
                key={z.id}
                style={{
                  width: '150px',
                  border: selection == z.id ? '2px solid #28a745' : '1px solid #ddd',
                  borderRadius: '8px',
                  padding: '10px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: '0.2s',
                  backgroundColor: selection == z.id ? '#e6f7e6' : '#fff'
                }}
                onClick={() => setSelection(z.id)}
              >
                <div style={{ fontWeight: 600 }}>{z.nom}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sous-zones pour lignes */}
      {type === 'lignes' && selection && (
        <>
          <h5 style={{ marginBottom: '15px', color: '#495057' }}>Sous-zones</h5>
          <div style={{
            display: 'flex',
            gap: '10px',
            marginBottom: '20px'
          }}>
            {["stations", "VHS", "depositaires"].map(st => (
              <button
                key={st}
                style={{
                  padding: '8px 16px',
                  borderRadius: '6px',
                  border: 'none',
                  fontWeight: 500,
                  backgroundColor: sousType === st ? '#0d6efd' : '#e9ecef',
                  color: sousType === st ? '#fff' : '#495057',
                  cursor: 'pointer',
                  transition: '0.2s'
                }}
                onClick={() => setSousType(st)}
              >
                {st.charAt(0).toUpperCase() + st.slice(1)}
              </button>
            ))}
          </div>

          {sousType && (
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '15px'
            }}>
               {sousZones[sousType]?.map(z => (
                <div
                  key={z.id}
                  style={{
                    width: '150px',
                    border: sousSelection == z.id ? '2px solid #28a745' : '1px solid #ddd',
                    borderRadius: '8px',
                    padding: '10px',
                    textAlign: 'center',
                    cursor: 'pointer',
                    transition: '0.2s',
                    backgroundColor: sousSelection == z.id ? '#e6f7e6' : '#fff'
                  }}
                  onClick={() => setSousSelection(z.id)}
                >
                  <div style={{ fontWeight: 600 }}>
                    {sousType === 'rames' ? `Rame n°${z.num_serie}` : z.nom}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      <div style={{ marginTop: '30px', textAlign: 'center' }}>
        <button
          onClick={handleNext}
          disabled={!type || !selection || (type === 'lignes' && (!sousType || !sousSelection))}
          style={{
            padding: '12px 30px',
            borderRadius: '8px',
            border: 'none',
            fontWeight: 600,
            fontSize: '16px',
            backgroundColor: '#28a745',
            color: '#fff',
            cursor: 'pointer',
            transition: '0.2s',
            opacity: (!type || !selection || (type === 'lignes' && (!sousType || !sousSelection))) ? 0.6 : 1
          }}
        >
          Continuer
        </button>
      </div>
    </div>
  );
}

ControleIndex.getLayout = function getLayout(page) {
  return <AgentLayout>{page}</AgentLayout>;
};
