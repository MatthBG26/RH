import { useState, useEffect } from 'react';
import { employeService } from '../services/employeService';

const EMPTY_FORM = {
  nom: '',
  prenom: '',
  email: '',
  mot_de_passe: '',
  date_embauche: '',
  salaire_base: '',
  role: 'employe',
};

export default function EmployesPage() {
  const [employes, setEmployes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    loadEmployes();
  }, []);

  async function loadEmployes() {
    try {
      setLoading(true);
      const data = await employeService.getAll();
      setEmployes(data);
      setError('');
    } catch (err) {
      setError("Impossible de charger les employes. Verifie que l'API tourne sur le port 4000.");
    } finally {
      setLoading(false);
    }
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function openCreateForm() {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setShowForm(true);
  }

  function openEditForm(employe) {
    setForm({
      nom: employe.nom,
      prenom: employe.prenom,
      email: employe.email,
      mot_de_passe: '',
      date_embauche: employe.date_embauche?.slice(0, 10) || '',
      salaire_base: employe.salaire_base,
      role: employe.role,
    });
    setEditingId(employe.id);
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setForm(EMPTY_FORM);
    setEditingId(null);
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (editingId) {
        await employeService.update(editingId, form);
      } else {
        await employeService.create(form);
      }
      await loadEmployes();
      closeForm();
    } catch (err) {
      const message = err.response?.data?.message || "Une erreur est survenue.";
      setError(message);
    }
  }

  async function handleDelete(id, nomComplet) {
    const confirmed = window.confirm(`Desactiver ${nomComplet} ? Cette action peut etre annulee par un admin.`);
    if (!confirmed) return;
    try {
      await employeService.remove(id);
      await loadEmployes();
    } catch (err) {
      setError("Impossible de desactiver cet employe.");
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Employes</h1>
          <p className="subtitle">{employes.length} employe{employes.length > 1 ? 's' : ''} actif{employes.length > 1 ? 's' : ''}</p>
        </div>
        <button className="btn-primary" onClick={openCreateForm}>+ Nouvel employe</button>
      </div>

      {error && <div className="alert">{error}</div>}

      {showForm && (
        <div className="modal-overlay" onClick={closeForm}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>{editingId ? 'Modifier employe' : 'Nouvel employe'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <label>
                  Prenom
                  <input name="prenom" value={form.prenom} onChange={handleChange} required />
                </label>
                <label>
                  Nom
                  <input name="nom" value={form.nom} onChange={handleChange} required />
                </label>
              </div>
              <label>
                Email
                <input type="email" name="email" value={form.email} onChange={handleChange} required />
              </label>
              {!editingId && (
                <label>
                  Mot de passe
                  <input type="password" name="mot_de_passe" value={form.mot_de_passe} onChange={handleChange} required minLength={6} />
                </label>
              )}
              <div className="form-row">
                <label>
                  Date d'embauche
                  <input type="date" name="date_embauche" value={form.date_embauche} onChange={handleChange} required />
                </label>
                <label>
                  Salaire de base
                  <input type="number" name="salaire_base" value={form.salaire_base} onChange={handleChange} required min="0" step="0.01" />
                </label>
              </div>
              <label>
                Role
                <select name="role" value={form.role} onChange={handleChange}>
                  <option value="employe">Employe</option>
                  <option value="manager">Manager</option>
                  <option value="rh">RH</option>
                </select>
              </label>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={closeForm}>Annuler</button>
                <button type="submit" className="btn-primary">{editingId ? 'Enregistrer' : 'Creer'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <p className="empty-state">Chargement...</p>
      ) : employes.length === 0 ? (
        <p className="empty-state">Aucun employe pour le moment. Ajoutes-en un pour commencer.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Nom</th>
              <th>Email</th>
              <th>Role</th>
              <th>Date d'embauche</th>
              <th>Salaire</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {employes.map((emp) => (
              <tr key={emp.id}>
                <td>{emp.prenom} {emp.nom}</td>
                <td>{emp.email}</td>
                <td><span className={`badge badge-${emp.role}`}>{emp.role}</span></td>
                <td>{emp.date_embauche ? new Date(emp.date_embauche).toLocaleDateString('fr-FR') : '-'}</td>
                <td>{Number(emp.salaire_base).toLocaleString('fr-FR')} EUR</td>
                <td className="actions">
                  <button className="btn-link" onClick={() => openEditForm(emp)}>Modifier</button>
                  <button className="btn-link btn-danger" onClick={() => handleDelete(emp.id, `${emp.prenom} ${emp.nom}`)}>Desactiver</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
