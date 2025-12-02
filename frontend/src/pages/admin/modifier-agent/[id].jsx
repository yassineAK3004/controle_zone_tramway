import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { fetchWithAuth } from "@/utils/fetchWithAuth";

export default function ModifierAgent() {
  const router = useRouter();
  const { id } = router.query;

  const [form, setForm] = useState({
    nom: "",
    prenom: "",
    email: "",
    specialite: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("access");
    if (!token) return router.push("/login");

    if (id) {
      fetchWithAuth(`http://localhost:8000/api/admin/agents/`, {
        headers: {},
      })
        .then((res) => res.json())
        .then((data) => {
          const agent = data.find((a) => a.id === parseInt(id));
          if (agent) {
            setForm({
              nom: agent.utilisateur.nom,
              prenom: agent.utilisateur.prenom,
              email: agent.utilisateur.email,
              specialite: agent.specialite || "",
              password: "",
              confirmPassword: "",
            });
          }
        })
        .catch(() => setError("Erreur lors du chargement des données"));
    }
  }, [id, router]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    const bodyData = {
      nom: form.nom,
      prenom: form.prenom,
      email: form.email,
      specialite: form.specialite.trim(),
    };

    if (form.password.trim() !== "") {
      bodyData.password = form.password;
    }

    try {
      const res = await fetchWithAuth(`http://localhost:8000/api/admin/modifier-agent/${id}/`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyData),
      });

      if (res.ok) {
        alert("Agent modifié !");
        router.push("/admin/agents");
      } else {
        const errorData = await res.json();
        setError(errorData.error || "Erreur lors de la modification");
      }
    } catch (err) {
      console.error(err);
      setError("Erreur serveur");
    }
  };

  return (
    <div className="container mt-5">
      <div className="card shadow-sm p-4 mx-auto" style={{ maxWidth: "600px", borderRadius: "1rem" }}>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h4 className="mb-0">Modifier Agent</h4>
          <button className="btn btn-outline-secondary btn-sm" onClick={() => router.push("/admin/agents")}>
            <i className="bi bi-arrow-left me-1"></i> Retour
          </button>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          {["nom", "prenom", "email"].map((field) => (
            <div className="form-floating mb-3" key={field}>
              <input
                type={field === "email" ? "email" : "text"}
                className="form-control"
                id={field}
                name={field}
                value={form[field]}
                onChange={handleChange}
                required
                placeholder={field}
              />
              <label htmlFor={field}>{field.charAt(0).toUpperCase() + field.slice(1)}</label>
            </div>
          ))}

          {/* Spécialité optionnelle */}
          <div className="form-floating mb-3">
            <input
              type="text"
              className="form-control"
              id="specialite"
              name="specialite"
              value={form.specialite}
              onChange={handleChange}
              placeholder="Spécialité"
            />
            <label htmlFor="specialite">Spécialité (optionnelle)</label>
          </div>

          <div className="form-floating mb-3 position-relative">
            <input
              type={showPassword ? "text" : "password"}
              className="form-control"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Mot de passe"
            />
            <label>Mot de passe (laisser vide pour ne pas changer)</label>
            <i
              className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`}
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: "absolute",
                top: "50%",
                right: "15px",
                transform: "translateY(-50%)",
                cursor: "pointer",
              }}
            ></i>
          </div>

          <div className="form-floating mb-4 position-relative">
            <input
              type={showConfirm ? "text" : "password"}
              className="form-control"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="Confirmer mot de passe"
            />
            <label>Confirmer mot de passe</label>
            <i
              className={`bi ${showConfirm ? "bi-eye-slash" : "bi-eye"}`}
              onClick={() => setShowConfirm(!showConfirm)}
              style={{
                position: "absolute",
                top: "50%",
                right: "15px",
                transform: "translateY(-50%)",
                cursor: "pointer",
              }}
            ></i>
          </div>

          <button className="btn btn-success w-100 rounded-pill" type="submit">
            Enregistrer
          </button>
        </form>
      </div>
    </div>
  );
}

ModifierAgent.getLayout = function getLayout(page) {
  return <AdminLayout>{page}</AdminLayout>;
};
