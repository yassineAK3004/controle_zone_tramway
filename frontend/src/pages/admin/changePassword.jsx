import { useRouter } from "next/router";
import { useState, useEffect } from "react";
import AdminLayout from "@/components/AdminLayout";
import { fetchWithAuth } from "@/utils/fetchWithAuth";

export default function ChangePassword() {
  const router = useRouter();
  const [form, setForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("access");
    if (!token) router.push("/login");
  }, [router]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (form.newPassword !== form.confirmPassword) {
      setError("Les nouveaux mots de passe ne correspondent pas.");
      return;
    }
    if (form.newPassword.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }

    try {
      const res = await fetchWithAuth("http://localhost:8000/api/change-password/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          old_password: form.oldPassword,
          new_password: form.newPassword,
          new_password2: form.confirmPassword,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setSuccess(data.detail || "Mot de passe changé avec succès.");
        setForm({ oldPassword: "", newPassword: "", confirmPassword: "" });
      } else {
        setError(data.detail || "Erreur lors du changement de mot de passe.");
      }
    } catch (err) {
      setError("Erreur serveur, veuillez réessayer plus tard.");
    }
  };

  return (
    <div className="container mt-5">
      <div className="card shadow-sm p-4 mx-auto" style={{ maxWidth: "600px", borderRadius: "1rem" }}>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h4 className="mb-0">Changer mot de passe</h4>
          <button className="btn btn-outline-secondary btn-sm" onClick={() => router.push("/admin/dashboard")}>
            ← Retour
          </button>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-floating mb-3 position-relative">
            <input
              type={showOld ? "text" : "password"}
              className="form-control"
              name="oldPassword"
              value={form.oldPassword}
              onChange={handleChange}
              placeholder="Ancien mot de passe"
              required
              minLength={8}
            />
            <label>Ancien mot de passe</label>
            <i
              className={`bi ${showOld ? "bi-eye-slash" : "bi-eye"}`}
              onClick={() => setShowOld(!showOld)}
              style={{
                position: "absolute",
                top: "50%",
                right: "15px",
                transform: "translateY(-50%)",
                cursor: "pointer",
              }}
            />
          </div>

          <div className="form-floating mb-3 position-relative">
            <input
              type={showNew ? "text" : "password"}
              className="form-control"
              name="newPassword"
              value={form.newPassword}
              onChange={handleChange}
              placeholder="Nouveau mot de passe"
              required
              minLength={8}
            />
            <label>Nouveau mot de passe</label>
            <i
              className={`bi ${showNew ? "bi-eye-slash" : "bi-eye"}`}
              onClick={() => setShowNew(!showNew)}
              style={{
                position: "absolute",
                top: "50%",
                right: "15px",
                transform: "translateY(-50%)",
                cursor: "pointer",
              }}
            />
          </div>

          <div className="form-floating mb-4 position-relative">
            <input
              type={showConfirm ? "text" : "password"}
              className="form-control"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="Confirmer nouveau mot de passe"
              required
              minLength={8}
            />
            <label>Confirmer nouveau mot de passe</label>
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
            />
          </div>

          <button className="btn btn-success w-100 rounded-pill" type="submit">
            Changer mot de passe
          </button>
        </form>
      </div>
    </div>
  );
}

ChangePassword.getLayout = function getLayout(page) {
  return <AdminLayout>{page}</AdminLayout>;
};
