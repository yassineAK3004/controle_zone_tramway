import React, { useState, useEffect } from 'react';

function Typewriter() {
  const descriptions = [
    "intuitive pour superviser vos réseaux de transport",
    "pour le suivi et contrôle des lignes de tramway et busway",
    "automatisée et une gestion unifiée facile d'utilisation",
    "pour optimiser vos opérations et faciliter la communication"
  ];

  const [index, setIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [blink, setBlink] = useState(true);

  useEffect(() => {
    if (!deleting && subIndex === descriptions[index].length + 1) {
      setTimeout(() => setDeleting(true), 2000);
      return;
    }

    if (deleting && subIndex === 0) {
      setDeleting(false);
      setIndex((prev) => (prev + 1) % descriptions.length);
      return;
    }

    const timeout = setTimeout(() => {
      setSubIndex((prev) => prev + (deleting ? -1 : 1));
    }, deleting ? 50 : 150);

    return () => clearTimeout(timeout);
  }, [subIndex, deleting, index]);

  useEffect(() => {
    const blinkInterval = setTimeout(() => {
      setBlink((prev) => !prev);
    }, 500);
    return () => clearTimeout(blinkInterval);
  }, [blink]);

  const currentText = descriptions[index].substring(0, subIndex);

  return (
    <h2 style={{ color: '#003366', fontWeight: '700', fontSize: '1.4rem', minHeight: '40px' }}>
      Bienvenue sur Controla, une plateforme <span>{currentText}</span>
      <span style={{ borderRight: blink ? '2px solid #003366' : 'none' }}></span>
    </h2>
  );
}

export default Typewriter;
