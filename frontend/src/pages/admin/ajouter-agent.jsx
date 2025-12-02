import { useRouter } from "next/router";
import { useState, useEffect } from "react";
import AdminLayout from "@/components/AdminLayout";
import { fetchWithAuth } from "@/utils/fetchWithAuth";

export default function AjouterAgent() {
  const router = useRouter();
  const [form, setForm] = useState({
    nom: "",
    prenom: "",
    email: "",
    password: "",
    confirmPassword: "",
    specialite: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("access");
    if (!token) {
      router.push("/login");
    }
  }, [router]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    try {
      const res = await fetchWithAuth("http://localhost:8000/api/admin/ajouter-agent/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (res.ok) {
        router.push("/admin/agents");
      } else {
        setError(data.error || data.detail || "Erreur lors de l’ajout");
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
          <h4 className="mb-0">Ajouter Agent</h4>
          <button className="btn btn-outline-secondary btn-sm" onClick={() => router.push("/admin/agents")}>
            <i className="bi bi-arrow-left me-1"></i> Retour
          </button>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          {["nom", "prenom", "email", "specialite"].map((field) => (
            <div className="form-floating mb-3" key={field}>
              <input
                type={field === "email" ? "email" : "text"}
                className="form-control"
                id={field}
                name={field}
                value={form[field]}
                onChange={handleChange}
                required={field !== "specialite"}
                placeholder={field}
              />
              <label htmlFor={field}>{field.charAt(0).toUpperCase() + field.slice(1)}</label>
            </div>
          ))}

          <div className="form-floating mb-3 position-relative">
            <input
              type={showPassword ? "text" : "password"}
              className="form-control"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Mot de passe"
              required
            />
            <label>Mot de passe</label>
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
              required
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
            Ajouter
          </button>
        </form>
      </div>
    </div>
  );
}

AjouterAgent.getLayout = function getLayout(page) {
  return <AdminLayout>{page}</AdminLayout>;
};
