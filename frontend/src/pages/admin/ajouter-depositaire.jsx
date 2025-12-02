import { useRouter } from "next/router";
import { useState, useEffect } from "react";
import AdminLayout from "@/components/AdminLayout";
import { fetchWithAuth } from "@/utils/fetchWithAuth";

export default function AjouterDepositaire() {
  const router = useRouter();
  const [form, setForm] = useState({
    nom: "",
    adresse: "",
    ligne: "",
  });
  const [lignes, setLignes] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("access");
    if (!token) {
      router.push("/login");
      return;
    }

    const fetchLignes = async () => {
      try {
        const res = await fetchWithAuth("http://localhost:8000/api/lignes/", { method: "GET" });
        if (!res.ok) throw new Error("Erreur chargement lignes");
        const data = await res.json();
        setLignes(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
        setLignes([]);
      }
    };

    fetchLignes();
  }, [router]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.nom || !form.ligne) {
      setError("Les champs nom et ligne sont obligatoires.");
      return;
    }

    setLoading(true);
    try {
      const dataToSend = {
        nom: form.nom,
        ligne: form.ligne,
      };

      if (form.adresse.trim() !== "") {
        dataToSend.adresse = form.adresse;
      }

      const res = await fetchWithAuth("http://localhost:8000/api/depositaires/ajouter/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dataToSend),
      });

      const data = await res.json();

      if (res.ok) {
        router.push("/admin/depositaires");
      } else {
        setError(data.error || data.detail || "Erreur lors de l’ajout");
      }
    } catch (err) {
      console.error(err);
      setError("Erreur serveur");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5">
      <div className="card shadow-sm p-4 mx-auto" style={{ maxWidth: "600px", borderRadius: "1rem" }}>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h4 className="mb-0">Ajouter Dépositaire</h4>
          <button className="btn btn-outline-secondary btn-sm" onClick={() => router.push("/admin/depositaires")}>
            <i className="bi bi-arrow-left me-1"></i> Retour
          </button>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-floating mb-3">
            <input
              type="text"
              className="form-control"
              id="nom"
              name="nom"
              value={form.nom}
              onChange={handleChange}
              placeholder="Nom"
              required
            />
            <label htmlFor="nom">Nom</label>
          </div>

          <div className="form-floating mb-3">
            <input
              type="text"
              className="form-control"
              id="adresse"
              name="adresse"
              value={form.adresse}
              onChange={handleChange}
              placeholder="Adresse"
            />
            <label htmlFor="adresse">Adresse (optionnelle)</label>
          </div>

          <div className="form-floating mb-4">
            <select
              className="form-select"
              id="ligne"
              name="ligne"
              value={form.ligne}
              onChange={handleChange}
              required
            >
              <option value="">-- Sélectionner une ligne --</option>
              {Array.isArray(lignes) &&
                lignes.map((ligne) => (
                  <option key={ligne.id} value={ligne.id}>
                    {ligne.nom}
                  </option>
                ))}
            </select>
            <label htmlFor="ligne">Ligne</label>
          </div>

          <button className="btn btn-success w-100 rounded-pill" type="submit" disabled={loading}>
            {loading ? "Enregistrement..." : "Ajouter"}
          </button>
        </form>
      </div>
    </div>
  );
}

AjouterDepositaire.getLayout = function getLayout(page) {
  return <AdminLayout>{page}</AdminLayout>;
};
