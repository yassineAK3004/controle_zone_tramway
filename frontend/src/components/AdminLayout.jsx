import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import 'bootstrap-icons/font/bootstrap-icons.css';

export default function AdminLayout({ children }) {
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('access');
    localStorage.removeItem('refresh');
    router.push('/login');
  };

  useEffect(() => {
    const token = localStorage.getItem("access");
    if (!token) {
      router.push("/login");
    }
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [router.asPath]);

  const handleToggleSidebar = () => {
    if (window.innerWidth <= 768) {
      setMobileMenuOpen(!mobileMenuOpen);
    } else {
      setCollapsed(!collapsed);
    }
  };

  return (
    <div className="admin-layout">
      {/* Overlay pour mobile */}
      {mobileMenuOpen && <div className="sidebar-overlay" onClick={() => setMobileMenuOpen(false)}></div>}

      {/* Sidebar */}
      <div className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileMenuOpen ? 'active' : ''}`}>
        <div className="sidebar-header">
          <img src="/imgs/logo.jpg" alt="Logo" className="logo-image" />
          <h2 className="logo-text">Controla</h2>
          <button className="toggle-btn" onClick={handleToggleSidebar}>
            <i className="bi bi-list"></i>
          </button>
        </div>
        <ul className="menu">
          <li onClick={() => router.push('/admin/dashboard')}>
            <i className="bi bi-speedometer2"></i>
            <span>Dashboard</span>
          </li>
          <li onClick={() => router.push('/admin/agents')}>
            <i className="bi bi-people"></i>
            <span>Gérer Agents</span>
          </li>
          <li onClick={() => router.push('/admin/rapports')}>
            <i className="bi bi-journal-text"></i>
            <span>Rapports Contrôle</span>
          </li>
          <li onClick={() => router.push('/admin/depositaires')}>
            <i className="bi bi-truck"></i>
            <span>Gérer Dépositaires</span>
          </li>
          <li onClick={() =>router.push('/admin/changePassword')}>
            <i className="bi bi-lock"></i>
            <span>Modifier Mot de Passe</span>
          </li>
          <li onClick={handleLogout}>
            <i className="bi bi-box-arrow-right"></i>
            <span>Déconnexion</span>
          </li>
        </ul>
      </div>

      {/* Main Content */}
      <div className="main-content">
        {/* Top Navbar */}
        <div className="top-navbar">
          <button
            className="hamburger"
            onClick={handleToggleSidebar}
            aria-label="Toggle menu"
          >
            <i className="bi bi-list"></i>
          </button>
          <div className="admin-right">
            <span className="admin-name">Bonjour Admin</span>
            <img src="/imgs/logopers.png" alt="Admin Avatar" className="admin-avatar" />
          </div>
        </div>

        {/* Page Content */}
         <div className="content">
            {children}
          </div>

      </div>

      {/* Styles CSS inchangés + ajouts pour la navbar */}
      <style jsx>{`
        .admin-layout {
          display: flex;
          min-height: 100vh;
          background-color: #ecf0f1;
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
          width: 50px;
          height: 50px;
          margin-right: 10px;
          object-fit: cover;
          border-radius: 50%;
        }

        .logo-text {
          font-size: 18px;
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
        }

        .menu li:hover {
          background-color: #34495e;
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
          padding: 40px;
          background-color: #ecf0f1;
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
          color: #2c3e50;
          cursor: pointer;
        }

        .admin-right {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .admin-name {
          font-weight: bold;
        }

        .admin-avatar {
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
            display: flex;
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
            padding: 20px;
          }
        }
      `}</style>
    </div>
  );
}
