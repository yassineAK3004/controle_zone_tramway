import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Typewriter from '@/components/Typewriter';

export default function Accueil() {
  const [popupContent, setPopupContent] = useState(null);
  const [isPopupVisible, setIsPopupVisible] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const openPopup = (type) => {
    const info = {
      tramway: {
        title: 'Informations Tramway',
        text: 'Le réseau de tramway de Casablanca comprend quatre lignes de tramway, T1, T2, T3 et T4, d’une longueur totale de 73km et 109 stations, connectées entre elles et avec les lignes du Busway via plus de 12 points de correspondance.'
      },
      busway: {
        title: 'Informations Busway',
        text: 'Le Busway de Casablanca est un réseau de bus à haut niveau de service desservant la ville de Casablanca au Maroc depuis le 1er mars 2024. Le réseau est constitué de 2 lignes, la ligne BW1 et la ligne BW2.'
      }
    };
    setPopupContent(info[type]);
    setIsPopupVisible(true);
  };

  const closePopup = () => setIsPopupVisible(false);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768 && menuOpen) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [menuOpen]);

  return (
    <div className={`app ${menuOpen ? 'menu-open' : ''}`}>
      {/* HEADER */}
      <header className="header">
        <div className="logo-container">
          <img src="/imgs/logo.jpg" alt="Logo CasaTransport" className="logo-image" />
          <h1 className="logo-text">CasaTransport</h1>
        </div>

        <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
          ☰
        </button>

        <nav className={`nav ${menuOpen ? 'nav-open' : ''}`}>
          <a href="#about" className="nav-link" onClick={() => setMenuOpen(false)}>À propos</a>
          <a href="#contact" className="nav-link" onClick={() => setMenuOpen(false)}>Contact</a>
          <Link href="/login" legacyBehavior>
            <a className="btn-login" onClick={() => setMenuOpen(false)}>Se connecter</a>
          </Link>
        </nav>
      </header>

      {/* Intro */}
      <section style={{ padding: '2rem', textAlign: 'center', backgroundColor: '#f1f5f9', margin: '1rem auto', borderRadius: '12px' }}>
        <Typewriter />
      </section>

      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="hero-grid">
          {[
            {
              key: 'tramway',
              title: 'Tramway',
              desc: 'Suivi intelligent et contrôle dynamique des lignes de tramway.',
              image: '/imgs/trame_img1.jpg'
            },
            {
              key: 'busway',
              title: 'Busway',
              desc: 'Supervisez vos opérations sur le réseau Busway en un clic.',
              image: '/imgs/bus_img1.jpg'
            }
          ].map(({ key, title, desc, image }) => (
            <div
              key={key}
              className="hero-card"
              style={{ backgroundImage: `url(${image})` }}
              onMouseEnter={e => e.currentTarget.classList.add('hovered')}
              onMouseLeave={e => e.currentTarget.classList.remove('hovered')}
            >
              <div className="hero-overlay"></div>
              <div className="hero-content">
                <h2>{title}</h2>
                <p>{desc}</p>
                <button className="btn-primary" onClick={() => openPopup(key)}>Plus d'infos</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* POPUP */}
      {isPopupVisible && (
        <div className="popup-overlay" onClick={closePopup}>
          <div className="popup-content" onClick={(e) => e.stopPropagation()}>
            <h2>{popupContent?.title}</h2>
            <p>{popupContent?.text}</p>
            <button onClick={closePopup} className="close-btn">Fermer</button>
          </div>
        </div>
      )}

      {/* ABOUT SECTION */}
      <section id="about" className="about-section">
        <h2>Pourquoi Controla ?</h2>
        <p>Une plateforme intuitive pour digitaliser la supervision des réseaux de transport urbain : tramways, bus, dépôts et stations.</p>
        <div className="features">
          {[
            {
              title: 'Suivi en temps réel',
              color: 'feature-blue',
              desc: 'Visualisez chaque point de contrôle avec une interface dynamique.'
            },
            {
              title: 'Rapports automatisés',
              color: 'feature-turquoise',
              desc: 'Export automatique des rapports après chaque intervention.'
            },
            {
              title: 'Gestion unifiée',
              color: 'feature-gray',
              desc: 'Un tableau de bord centralisé pour tous vos secteurs.'
            }
          ].map(({ title, color, desc }, i) => (
            <div key={i} className={`feature-card ${color}`}>
              <h3>{title}</h3>
              <p>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="contact-images-section">
        <div className="contact-block">
          <div className="contact-image left" style={{ backgroundImage: "url('/imgs/trame_img2.jpg')" }}></div>
          <div className="contact-text">
            <h2>Assistance dédiée aux agents</h2>
            <p>Notre support est disponible pour vous accompagner dans la prise en main de la plateforme, résoudre vos questions techniques, et garantir la continuité de vos missions terrain.</p>
            <p>Contactez-nous par email : <a href="mailto:support@casatransport.ma" className="email-link">support@casatransport.ma</a></p>
          </div>
        </div>

        <div className="contact-block reverse">
          <div className="contact-image right" style={{ backgroundImage: "url('/imgs/bus_img2.jpg')" }}></div>
          <div className="contact-text">
            <h2>Des outils simples et efficaces</h2>
            <p>Gérez vos contrôles en temps réel, accédez aux rapports instantanés et facilitez la communication entre équipes grâce à une interface pensée pour vous.</p>
            <p>Accessible partout, sur smartphone, tablette ou ordinateur.</p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <h2>Prêt à optimiser vos opérations ?</h2>
        <p>Rejoignez-nous et prenez le contrôle de votre réseau de transport urbain en toute simplicité.</p>
        <div className="cta-buttons">
          <Link href="/login" legacyBehavior>
            <a className="btn-login">Connexion</a>
          </Link>
          <button className="btn-cta-secondary">Découvrir</button>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-content">
          <span>CasaTransport © {new Date().getFullYear()}</span>
          <div className="footer-links">
            <a href="#privacy">Confidentialité</a>
            <a href="#terms">Conditions</a>
            <a href="#contact">Support</a>
          </div>
        </div>
      </footer>
    
    <style jsx>{`
       /* ======= Hamburger Responsive CSS Minimal ======= */
        .nav {
          display: flex;
          gap: 2rem;
          align-items: center;
        }

        .hamburger {
          display: none;
          font-size: 1.8rem;
          background: none;
          border: none;
          color: white;
          cursor: pointer;
        }

        @media (max-width: 768px) {
          .nav {
            display: none;
            flex-direction: column;
            gap: 1.2rem;
            position: absolute;
            top: 70px;
            right: 0;
            background: #003366;
            width: 100%;
            padding: 1rem 2rem;
            box-shadow: 0 8px 12px rgba(0, 0, 0, 0.2);
            z-index: 9999;
          }

          .app.menu-open .nav {
            display: flex;
          }

          .hamburger {
            display: block;
          }
        }

    }`}</style>  
          


    </div>
  );
}
