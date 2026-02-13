import React, { useState, useEffect } from 'react';
import { API_BASE_URL, API_ENDPOINTS } from '../../config/api';

export function AdminSettings() {
    const [contents, setContents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState(null);
    const [editForm, setEditForm] = useState({ value_fr: '', value_en: '' });

    const fetchContent = async () => {
        setLoading(true);
        try {
            const response = await fetch(API_ENDPOINTS.uiContent);
            const data = await response.json();
            setContents(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchContent();
    }, []);

    const handleEdit = (item) => {
        setEditingId(item.id);
        setEditForm({ value_fr: item.value_fr || '', value_en: item.value_en || '' });
    };

    const handleSave = async (id) => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/ui-content/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(editForm)
            });
            if (response.ok) {
                setEditingId(null);
                fetchContent();
            }
        } catch (e) { console.error(e); }
    };

    // Sections gérées par la page AdminAccueil — les exclure d'ici
    const accueilSections = ['about', 'missions', 'mission_item', 'news', 'babillard', 'milestone', 'contact'];

    const groupedContent = contents
        .filter(item => !accueilSections.includes(item.section))
        .reduce((acc, curr) => {
            if (!acc[curr.section]) acc[curr.section] = [];
            acc[curr.section].push(curr);
            return acc;
        }, {});

    return (
        <div>
            <div className="mb-4">
                <h2 className="fw-bold">Paramètres du Site</h2>
                <p className="text-muted">Modifiez les textes statiques et les libellés de l'interface.</p>
            </div>

            {loading ? (
                <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>
            ) : (
                Object.keys(groupedContent).map(section => (
                    <div key={section} className="card border-0 shadow-sm mb-4">
                        <div className="card-header bg-white py-3">
                            <h5 className="mb-0 fw-bold text-capitalize">{section}</h5>
                        </div>
                        <div className="table-responsive">
                            <table className="table table-hover align-middle mb-0">
                                <thead className="table-light">
                                    <tr>
                                        <th style={{ width: '20%' }}>Clé</th>
                                        <th>Contenu (FR)</th>
                                        <th>Contenu (EN)</th>
                                        <th style={{ width: '15%' }} className="text-end px-3">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {groupedContent[section].map(item => (
                                        <tr key={item.id}>
                                            <td className="text-muted small fw-bold">{item.key_name}</td>
                                            <td>
                                                {editingId === item.id ? (
                                                    <textarea
                                                        className="form-control form-control-sm"
                                                        value={editForm.value_fr}
                                                        onChange={(e) => setEditForm({ ...editForm, value_fr: e.target.value })}
                                                    />
                                                ) : (
                                                    item.value_fr
                                                )}
                                            </td>
                                            <td>
                                                {editingId === item.id ? (
                                                    <textarea
                                                        className="form-control form-control-sm"
                                                        value={editForm.value_en}
                                                        onChange={(e) => setEditForm({ ...editForm, value_en: e.target.value })}
                                                    />
                                                ) : (
                                                    item.value_en || <span className="text-muted italic">Non défini</span>
                                                )}
                                            </td>
                                            <td className="text-end px-3">
                                                {editingId === item.id ? (
                                                    <div className="d-flex gap-2 justify-content-end">
                                                        <button className="btn btn-sm btn-success rounded-pill" onClick={() => handleSave(item.id)}>Enregistrer</button>
                                                        <button className="btn btn-sm btn-light rounded-pill" onClick={() => setEditingId(null)}>Annuler</button>
                                                    </div>
                                                ) : (
                                                    <button className="btn btn-sm btn-outline-primary rounded-pill" onClick={() => handleEdit(item)}>
                                                        <i className="bx bx-edit-alt"></i> Modifier
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ))
            )}
        </div>
    );
}
