import { useState, useEffect } from 'react';
import { API_ENDPOINTS } from '../config/api';

export function useArticleDetails(id) {
    const [article, setArticle] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!id) {
            setLoading(false);
            return;
        }

        setLoading(true);
        fetch(API_ENDPOINTS.articleById(id))
            .then(res => {
                if (!res.ok) {
                    throw new Error('Article non trouvé');
                }
                return res.json();
            })
            .then(data => {
                setArticle(data);
                setLoading(false);
            })
            .catch(err => {
                setError(err.message);
                setLoading(false);
            });
    }, [id]);

    return { article, loading, error };
}
