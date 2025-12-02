import React, { useState } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Veuillez remplir tous les champs");
      return;
    }
    setError('');
    try {
      const res = await fetch('http://localhost:8000/api/login/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok) {
        // Stocke le token si tu utilises JWT
        if (data.access) localStorage.setItem('access', data.access);
        if (data.refresh) localStorage.setItem('refresh', data.refresh);

        if (data.role === 'admin') {
          window.location.href = '/admin/dashboard';
        } else if (data.role === 'agent') {
          window.location.href = '/agent/dashboard';
        } else {
          setError("Rôle inconnu");
        }
      } else {
        setError(data.error || "Erreur d'authentification");
      }
    } catch (err) {
      setError("Erreur serveur");
    }
  };

  return (
    <div className="login-bg-glass">
      <div className="login-glass-card">
        <div className="text-center mb-4">
          <img
            src="/imgs/logo.jpg"
            alt="Logo CasaTransport"
            className="login-logo mb-3"
          />
          <h2 className="login-title">Bienvenue sur Controla</h2>
          <p className="login-desc">Connectez-vous pour superviser vos opérations</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="mb-3 text-start">
            <label htmlFor="email" className="form-label">Email</label>
            <input
              id="email"
              type="email"
              className="form-control custom-input"
              placeholder="exemple@domain.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="username"
            />
          </div>

          <div className="mb-3 text-start">
            <label htmlFor="password" className="form-label">Mot de passe</label>
            <div className="input-group">
              <input
                id="password"
                type={showPwd ? "text" : "password"}
                className="form-control custom-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                className="btn btn-outline-secondary toggle-pwd-btn"
                onClick={() => setShowPwd(v => !v)}
                tabIndex={-1}
              >
                <i className={`bi ${showPwd ? 'bi-eye-slash' : 'bi-eye'}`}></i>
              </button>
            </div>
          </div>

          {error && (
            <div className="alert alert-danger py-2" role="alert">
              {error}
            </div>
          )}

          <button type="submit" className="btn btn-login w-100">
            Se connecter
          </button>
        </form>

        <div className="text-center mt-3">
          <a href="/" className="login-link d-inline-flex align-items-center">
            <i className="bi bi-arrow-left me-1"></i> Retour à l’accueil
          </a>
        </div>
      </div>
    </div>
  );
}