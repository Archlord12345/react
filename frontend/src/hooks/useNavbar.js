import { useState, useEffect } from 'react';
import { normalizeUrl } from './utils';

export function useNavbar() {
  const [navbar, setNavbar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchNavbar() {
      try {
        const response = await fetch('/api/navbar');
        if (response.ok) {
          const data = await response.json();
          // Normaliser les liens récursivement
          const normalizedData = data.map(category => ({
            ...category,
            links: (category.links || []).map(link => ({
              ...link,
              url: normalizeUrl(link.url)
            }))
          }));
          setNavbar(normalizedData);
        } else {
          setError('Erreur lors du chargement de la navigation');
        }
      } catch (e) {
        setError('Erreur de connexion');
        console.error('Erreur chargement navbar:', e);
      } finally {
        setLoading(false);
      }
    }
    fetchNavbar();
  }, []);

  return { navbar, loading, error };
}
