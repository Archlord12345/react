import { useState, useEffect } from 'react';

export function usePersonnels() {
  const [personnels, setPersonnels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchPersonnels() {
      try {
        const response = await fetch('/api/personnels');
        if (response.ok) {
          const data = await response.json();
          setPersonnels(data);
        } else {
          setError('Erreur lors du chargement du personnel');
        }
      } catch (e) {
        setError('Erreur de connexion');
        console.error('Erreur chargement personnels:', e);
      } finally {
        setLoading(false);
      }
    }
    fetchPersonnels();
  }, []);

  return { personnels, loading, error };
}
