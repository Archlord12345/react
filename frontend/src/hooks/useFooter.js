import { useState, useEffect } from 'react';
import { normalizeUrl } from './utils';

export function useFooter() {
  const [footer, setFooter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchFooter() {
      try {
        const response = await fetch('/api/footer');
        if (response.ok) {
          const data = await response.json();
          // Normaliser les liens
          const normalizedData = {
            ...data,
            links: (data.links || []).map(link => ({
              ...link,
              url: normalizeUrl(link.url)
            }))
          };
          setFooter(normalizedData);
        } else {
          setError('Erreur lors du chargement du footer');
        }
      } catch (e) {
        setError('Erreur de connexion');
        console.error('Erreur chargement footer:', e);
      } finally {
        setLoading(false);
      }
    }
    fetchFooter();
  }, []);

  return { footer, loading, error };
}
