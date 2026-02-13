import { useState, useEffect } from 'react';

export function useUIContent(section = null) {
  const [uiContent, setUiContent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchUIContent() {
      try {
        const url = section ? `/api/ui-content?section=${section}` : '/api/ui-content';
        const response = await fetch(url);
        if (response.ok) {
          const data = await response.json();
          setUiContent(data);
        } else {
          setError('Erreur lors du chargement du contenu UI');
        }
      } catch (e) {
        setError('Erreur de connexion');
        console.error('Erreur chargement UI content:', e);
      } finally {
        setLoading(false);
      }
    }
    fetchUIContent();
  }, [section]);

  const getValue = (section, key) => {
    const item = uiContent.find(i => i.section === section && i.key_name === key);
    return item?.value_fr || '';
  };

  return { uiContent, loading, error, getValue };
}
