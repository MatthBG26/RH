import { useState, useEffect } from 'react';
import { congeService } from '../services/congeService';
import { employeService } from '../services/employeService';

const EMPTY_FORM = {
  employe_id: '',
  type_conge_id: '',
  date_debut: '',
  date_fin: '',
  commentaire: '',
};

const STATUT_LABELS = {
  en_attente: 'En attente',
  valide: 'Valide',
  refuse: 'Refuse',
};

export default function CongesPage() {
  const [demandes, setDemandes] = useState([]);
  const [employes, setEmployes] = useState([]);
  const [types, setTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [formError, setFormError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      const [demandesData, employesData, typesData] = await Promise.all([
        congeService.getAll(),
        employeService.getAll(),
        congeService.getTypes(),
      ]);
      setDemandes(demandesData);
      setEmployes(employesData);
      setTypes(typesData);
      setPageError('');
    } catch (err) {
      setPageError("Impossible de charger les donnees. Verifie que l'API tourne sur le port 4000.");
    } finally {
      setLoading(false);
    }
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function openForm() {
    setForm(EMPTY_FORM);
    setFormError('');
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setForm(EMPTY_FORM);
    setFormError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');
    try {
      await congeService.create(form);
      await loadData();
      closeForm();
    } catch (err) {
      const message = err.response?.data?.message || "Une erreur est survenue.";
      setFormError(message);
    }
  }

  async function handleValider(id) {
    try {
      const validateur = employes.find((e) => e.role === 'rh' || e.role === 'manager');
      await congeService.valider(id, validateur?.id || null);
      await loadData();
    } catch (err) {
      setPageError("Impossible de valider cette demande.");
    }
  }

  async function handleRefuser(id) {
    try {
      const validateur = employes.find((e) => e.role === 'rh' || e.role === 'manager');
      await congeService.refuser(id, validateur?.id || null);
      await loadData();
    } catch (err) {
      setPageError("Impossible de refuser cette demande.");
    }
  }

  function nombreDeJours(debut, fin) {
    const d1 = new Date(debut);
    const d2 = new Date(fin);
    return Math.round((d2 - d1) / (1000 * 60 * 60 * 24)) + 1;
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Conges</h1>
          <p className="subtitle">{demandes.length} demande{demandes.length > 1 ? 's' : ''} au total</p>
        </div>
        <button className="btn-primary" onClick={openForm} disabled={employes.length === 0}>
          + Nouvelle demande
        </button>
      </div>

      {pageError && <div className="alert">{pageError}</div>}
      {employes.length === 0 && !loading && (
        <div className="alert alert-info">Cree d'abord un employe avant de pouvoir faire une demande de conge.</div>
      )}

      {showForm && (
        <div className="modal-overlay" onClick={closeForm}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Nouvelle demande de conge</h2>
            {formError && <div className="alert">{formError}</div>}
            <form onSubmit={handleSubmit}>
              <label>
                Employe
                <select name="employe_id" value={form.employe_id} onChange={handleChange} required>
                  <option value="">Selectionner un employe</option>
                  {employes.map((emp) => (
                    <option key={emp.id} value={emp.id}>{emp.prenom} {emp.nom}</option>
                  ))}
                </select>
              </label>
              <label>
                Type de conge
                <select name="type_conge_id" value={form.type_conge_id} onChange={handleChange} required>
                  <option value="">Selectionner un type</option>
                  {types.map((t) => (
                    <option key={t.id} value={t.id}>{t.libelle}</option>
                  ))}
                </select>
              </label>
              <div className="form-row">
                <label>
                  Date de debut
                  <input type="date" name="date_debut" value={form.date_debut} onChange={handleChange} required />
                </label>
                <label>
                  Date de fin
                  <input type="date" name="date_fin" value={form.date_fin} onChange={handleChange} required />
                </label>
              </div>
              <label>
                Commentaire (optionnel)
                <input name="commentaire" value={form.commentaire} onChange={handleChange} />
              </label>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={closeForm}>Annuler</button>
                <button type="submit" className="btn-primary">Soumettre</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <p className="empty-state">Chargement...</p>
      ) : demandes.length === 0 ? (
        <p className="empty-state">Aucune demande de conge pour le moment.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Employe</th>
              <th>Type</th>
              <th>Periode</th>
              <th>Jours</th>
              <th>Statut</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {demandes.map((d) => (
              <tr key={d.id}>
                <td>{d.employe_prenom} {d.employe_nom}</td>
                <td>{d.type_conge}</td>
                <td>
                  {new Date(d.date_debut).toLocaleDateString('fr-FR')} - {new Date(d.date_fin).toLocaleDateString('fr-FR')}
                </td>
                <td>{nombreDeJours(d.date_debut, d.date_fin)}</td>
                <td><span className={`badge badge-statut-${d.statut}`}>{STATUT_LABELS[d.statut]}</span></td>
                <td className="actions">
                  {d.statut === 'en_attente' && (
                    <>
                      <button className="btn-link" onClick={() => handleValider(d.id)}>Valider</button>
                      <button className="btn-link btn-danger" onClick={() => handleRefuser(d.id)}>Refuser</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
