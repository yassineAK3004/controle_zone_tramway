import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import 'bootstrap-icons/font/bootstrap-icons.css';

export default function AgentLayout({ children }) {
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [prenomNom, setPrenomNom] = useState('');
  const [loadingUser, setLoadingUser] = useState(true);
  const BACK = "http://localhost:8000";

  const logout = () => {
    localStorage.removeItem('access');
    localStorage.removeItem('refresh');
    router.replace('/login');
  };

  useEffect(() => {
    const token = localStorage.getItem('access');
    if (!token) return logout();

    fetch(`${BACK}/api/agent/me/`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => res.json())
      .then(data => setPrenomNom(`${data.prenom} ${data.nom}`))
      .catch(logout)
      .finally(() => setLoadingUser(false));
  }, []);

  useEffect(() => {
    if (mobileMenuOpen && window.innerWidth > 768) setMobileMenuOpen(false);
  }, [router.asPath]);

  if (loadingUser) return (
    <div style={{ padding:30, textAlign:'center' }}>Chargement...</div>
  );

  return (
    <div className="agent-layout">
      {mobileMenuOpen && <div className="sidebar-overlay" onClick={()=>setMobileMenuOpen(false)} />}
      <div className={`sidebar ${collapsed?'collapsed':''} ${mobileMenuOpen?'active':''}`}>
        <div className="sidebar-header">
          <img src="/imgs/logo.jpg" className="logo-image" alt="Logo"/>
          <h2 className="logo-text">Controla</h2>
          <button className="toggle-btn" onClick={() => window.innerWidth <= 768 ? setMobileMenuOpen(!mobileMenuOpen) : setCollapsed(!collapsed)}>
            <i className="bi bi-list"/>
          </button>
        </div>
        <ul className="menu">
          <li onClick={() => router.push('/agent/dashboard')}>
            <i className="bi bi-speedometer2"/><span>Dashboard</span>
          </li>
          <li onClick={() => router.push('/agent/controle')}>
            <i className="bi bi-gear"/><span>Contrôle</span>
          </li>
          <li onClick={() => router.push('/agent/controle/mesControles')}>
            <i className="bi bi-file-earmark-text"/><span>Consulter vos contrôles</span>
          </li>
          <li onClick={logout}>
            <i className="bi bi-box-arrow-right"/><span>Déconnexion</span>
          </li>
        </ul>
      </div>
      <div className="main-content">
        <div className="top-navbar">
          <button className="hamburger" onClick={() => window.innerWidth <= 768 ? setMobileMenuOpen(!mobileMenuOpen) : setCollapsed(!collapsed)}>
            <i className="bi bi-list"/>
          </button>
          <div className="agent-right">
            <span className="agent-name">Bonjour {prenomNom}</span>
            <img src="/imgs/logoagent.png" className="agent-avatar" alt="Agent"/>
          </div>
        </div>
        <div className="content">{children}</div>
      </div>

      <style jsx>{`
        .agent-layout {
          display: flex;
          min-height: 100vh;
          background-color: #f8f9fa;
        }

        .sidebar {
          width: 250px;
          background-color: #2c3e50;
          color: white;
          display: flex;
          flex-direction: column;
          transition: width 0.3s;
          z-index: 1001;
        }

        .sidebar.collapsed {
          width: 70px;
        }

        .sidebar-header {
          display: flex;
          align-items: center;
          padding: 15px;
          position: relative;
        }

        .logo-image {
          width: 45px;
          height: 45px;
          margin-right: 10px;
          object-fit: cover;
          border-radius: 50%;
        }

        .logo-text {
          font-size: 20px;
          white-space: nowrap;
          transition: opacity 0.3s;
        }

        .sidebar.collapsed .logo-text {
          opacity: 0;
        }

        .toggle-btn {
          position: absolute;
          right: 10px;
          top: 15px;
          background: none;
          border: none;
          color: #fff;
          font-size: 20px;
          cursor: pointer;
          display: none;
        }

        .menu {
          list-style: none;
          padding: 0;
          margin-top: 20px;
        }

        .menu li {
          display: flex;
          align-items: center;
          padding: 15px 20px;
          cursor: pointer;
          transition: background 0.2s;
          position: relative;
        }

        .menu li:hover {
          background-color: #40739e;
        }

        .menu li i {
          margin-right: 15px;
          min-width: 20px;
          text-align: center;
          font-size: 18px;
        }

        .menu li span {
          transition: opacity 0.3s;
          white-space: nowrap;
        }

        .sidebar.collapsed .menu li span {
          opacity: 0;
          pointer-events: none;
        }

        .main-content {
          flex: 1;
          padding: 30px;
          background-color: #f8f9fa;
          display: flex;
          flex-direction: column;
        }

        .top-navbar {
          background-color: white;
          border-bottom: 1px solid #ddd;
          padding: 10px 20px;
          margin-bottom: 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
        }

        .hamburger {
          display: block;
          background: none;
          border: none;
          font-size: 24px;
          color: #273c75;
          cursor: pointer;
        }

        .agent-right {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .agent-name {
          font-weight: 600;
          color: #273c75;
        }

        .agent-avatar {
          width: 35px;
          height: 35px;
          border-radius: 50%;
          object-fit: cover;
        }

        .sidebar-overlay {
          display: none;
        }

        @media (max-width: 768px) {
          .sidebar {
            position: fixed;
            top: 0;
            left: -250px;
            width: 250px;
            height: 100vh;
            transition: left 0.3s;
          }

          .sidebar.active {
            left: 0;
          }

          .sidebar-overlay {
            display: block;
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0, 0, 0, 0.3);
            z-index: 1000;
          }

          .main-content {
            padding: 15px;
          }
        }
      `}</style>
    </div>
  );
}
