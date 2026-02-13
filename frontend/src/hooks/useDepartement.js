import { useState, useEffect } from 'react';

export function useDepartement() {
  const [departement, setDepartement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchDepartement() {
      try {
        const response = await fetch('/api/departement');
        if (response.ok) {
          const data = await response.json();
          setDepartement(data);
        } else {
          setError('Erreur lors du chargement des informations du département');
        }
      } catch (e) {
        setError('Erreur de connexion');
        console.error('Erreur chargement département:', e);
      } finally {
        setLoading(false);
      }
    }
    fetchDepartement();
  }, []);

  return { departement, loading, error };
}
