import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../../../config/api';
import { useToast } from '../../../hooks/useToast';

export function FooterForm({ item, onSuccess, onCancel }) {
    const [formData, setFormData] = useState({
        description_fr: '',
        description_en: '',
        facebook_url: '',
        twitter_url: '',
        linkedin_url: '',
        address: '',
        phone: '',
        email: '',
        copyright: ''
    });
    const [loading, setLoading] = useState(false);
    const { notify } = useToast();

    useEffect(() => {
        if (item) {
            setFormData({
                description_fr: item.description_fr || '',
                description_en: item.description_en || '',
                facebook_url: item.facebook_url || '',
                twitter_url: item.twitter_url || '',
                linkedin_url: item.linkedin_url || '',
                address: item.address || '',
                phone: item.phone || '',
                email: item.email || '',
                copyright: item.copyright || ''
            });
        }
    }, [item]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const url = item
                ? `${API_BASE_URL}/api/footer/${item.id}`
                : `${API_BASE_URL}/api/footer`;
            const method = item ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (response.ok) onSuccess();
            else notify('Erreur lors de l\'enregistrement', 'error');
        } catch (err) {
            console.error(err);
            notify('Erreur de connexion', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="row g-4">
            <div className="col-12">
                <label className="form-label fw-bold">Description (FR)</label>
                <textarea name="description_fr" className="form-control" rows="3" value={formData.description_fr} onChange={handleChange}></textarea>
            </div>
            <div className="col-12">
                <label className="form-label fw-bold">Description (EN)</label>
                <textarea name="description_en" className="form-control" rows="3" value={formData.description_en} onChange={handleChange}></textarea>
            </div>
            <div className="col-12">
                <label className="form-label fw-bold">Adresse</label>
                <input type="text" name="address" className="form-control" value={formData.address} onChange={handleChange} />
            </div>
            <div className="col-md-6">
                <label className="form-label fw-bold">Téléphone</label>
                <input type="text" name="phone" className="form-control" value={formData.phone} onChange={handleChange} />
            </div>
            <div className="col-md-6">
                <label className="form-label fw-bold">Email</label>
                <input type="email" name="email" className="form-control" value={formData.email} onChange={handleChange} />
            </div>
            <div className="col-md-4">
                <label className="form-label fw-bold">Facebook URL</label>
                <input type="text" name="facebook_url" className="form-control" value={formData.facebook_url} onChange={handleChange} />
            </div>
            <div className="col-md-4">
                <label className="form-label fw-bold">Twitter URL</label>
                <input type="text" name="twitter_url" className="form-control" value={formData.twitter_url} onChange={handleChange} />
            </div>
            <div className="col-md-4">
                <label className="form-label fw-bold">LinkedIn URL</label>
                <input type="text" name="linkedin_url" className="form-control" value={formData.linkedin_url} onChange={handleChange} />
            </div>
            <div className="col-12">
                <label className="form-label fw-bold">Copyright</label>
                <input type="text" name="copyright" className="form-control" placeholder="© 2024 Département de Mathématiques" value={formData.copyright} onChange={handleChange} />
            </div>
            <div className="col-12 d-flex gap-3 justify-content-end pt-3 border-top">
                <button type="button" className="btn btn-outline-secondary rounded-pill px-4" onClick={onCancel}>Annuler</button>
                <button type="submit" className="btn btn-primary rounded-pill px-5" disabled={loading}>
                    {loading ? 'Envoi...' : (item ? 'Mettre à jour' : 'Ajouter')}
                </button>
            </div>
        </form>
    );
}
