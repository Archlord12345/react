import { useState, useEffect } from 'react';

export function usePage(nom, lang = 'fr') {
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!nom) {
      setLoading(false);
      return;
    }

    async function fetchPage() {
      try {
        const response = await fetch(`/api/pages?nom=${nom}&lang=${lang}`);
        if (response.ok) {
          const data = await response.json();
          setPage(data);
        } else {
          setError('Page non trouvée');
        }
      } catch (e) {
        setError('Erreur de connexion');
        console.error('Erreur chargement page:', e);
      } finally {
        setLoading(false);
      }
    }
    fetchPage();
  }, [nom, lang]);

  return { page, loading, error };
}
