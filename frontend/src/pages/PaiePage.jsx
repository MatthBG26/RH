import { useState, useEffect } from 'react';
import { paieService } from '../services/paieService';
import { employeService } from '../services/employeService';

const EMPTY_FORM = {
  employe_id: '',
  mois: '',
  salaire_brut: '',
  primes: '',
};

export default function PaiePage() {
  const [bulletins, setBulletins] = useState([]);
  const [employes, setEmployes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [formError, setFormError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [apercu, setApercu] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      const [bulletinsData, employesData] = await Promise.all([
        paieService.getAll(),
        employeService.getAll(),
      ]);
      setBulletins(bulletinsData);
      setEmployes(employesData);
      setPageError('');
    } catch (err) {
      setPageError("Impossible de charger les donnees. Verifie que l'API tourne sur le port 4000.");
    } finally {
      setLoading(false);
    }
  }

  function handleChange(e) {
    const newForm = { ...form, [e.target.name]: e.target.value };
    setForm(newForm);
    calculerApercu(newForm);
  }

  function calculerApercu(f) {
    const brut = Number(f.salaire_brut) || 0;
    const primes = Number(f.primes) || 0;
    if (brut <= 0) {
      setApercu(null);
      return;
    }
    const total = brut + primes;
    const cotisations = Math.round(total * 0.22 * 100) / 100;
    const net = Math.round((total - cotisations) * 100) / 100;
    setApercu({ total, cotisations, net });
  }

  function handleEmployeSelect(e) {
    const employeId = e.target.value;
    const employe = employes.find((emp) => emp.id === employeId);
    const newForm = {
      ...form,
      employe_id: employeId,
      salaire_brut: employe ? employe.salaire_base : '',
    };
    setForm(newForm);
    calculerApercu(newForm);
  }

  function openForm() {
    setForm(EMPTY_FORM);
    setApercu(null);
    setFormError('');
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setForm(EMPTY_FORM);
    setApercu(null);
    setFormError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');
    try {
      const payload = { ...form, mois: `${form.mois}-01` };
      await paieService.create(payload);
      await loadData();
      closeForm();
    } catch (err) {
      const message = err.response?.data?.message || "Une erreur est survenue.";
      setFormError(message);
    }
  }

  async function handleValider(id) {
    try {
      await paieService.valider(id);
      await loadData();
    } catch (err) {
      setPageError("Impossible de valider ce bulletin.");
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Paie</h1>
          <p className="subtitle">{bulletins.length} bulletin{bulletins.length > 1 ? 's' : ''} genere{bulletins.length > 1 ? 's' : ''}</p>
        </div>
        <button className="btn-primary" onClick={openForm} disabled={employes.length === 0}>
          + Nouveau bulletin
        </button>
      </div>

      {pageError && <div className="alert">{pageError}</div>}
      {employes.length === 0 && !loading && (
        <div className="alert alert-info">Cree d'abord un employe avant de generer un bulletin.</div>
      )}

      {showForm && (
        <div className="modal-overlay" onClick={closeForm}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Nouveau bulletin de paie</h2>
            {formError && <div className="alert">{formError}</div>}
            <form onSubmit={handleSubmit}>
              <label>
                Employe
                <select name="employe_id" value={form.employe_id} onChange={handleEmployeSelect} required>
                  <option value="">Selectionner un employe</option>
                  {employes.map((emp) => (
                    <option key={emp.id} value={emp.id}>{emp.prenom} {emp.nom}</option>
                  ))}
                </select>
              </label>
              <label>
                Mois
                <input type="month" name="mois" value={form.mois} onChange={handleChange} required />
              </label>
              <div className="form-row">
                <label>
                  Salaire brut
                  <input type="number" name="salaire_brut" value={form.salaire_brut} onChange={handleChange} required min="0" step="0.01" />
                </label>
                <label>
                  Primes (optionnel)
                  <input type="number" name="primes" value={form.primes} onChange={handleChange} min="0" step="0.01" />
                </label>
              </div>

              {apercu && (
                <div className="apercu-paie">
                  <div className="apercu-row">
                    <span>Total brut</span>
                    <span>{apercu.total.toLocaleString('fr-FR')} EUR</span>
                  </div>
                  <div className="apercu-row">
                    <span>Cotisations (22%)</span>
                    <span>- {apercu.cotisations.toLocaleString('fr-FR')} EUR</span>
                  </div>
                  <div className="apercu-row apercu-net">
                    <span>Salaire net</span>
                    <span>{apercu.net.toLocaleString('fr-FR')} EUR</span>
                  </div>
                </div>
              )}

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={closeForm}>Annuler</button>
                <button type="submit" className="btn-primary">Generer</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <p className="empty-state">Chargement...</p>
      ) : bulletins.length === 0 ? (
        <p className="empty-state">Aucun bulletin de paie pour le moment.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Employe</th>
              <th>Mois</th>
              <th>Brut</th>
              <th>Cotisations</th>
              <th>Net</th>
              <th>Statut</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {bulletins.map((b) => (
              <tr key={b.id}>
                <td>{b.employe_prenom} {b.employe_nom}</td>
                <td>{new Date(b.mois).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</td>
                <td>{Number(b.salaire_brut).toLocaleString('fr-FR')} EUR</td>
                <td>{Number(b.cotisations).toLocaleString('fr-FR')} EUR</td>
                <td><strong>{Number(b.salaire_net).toLocaleString('fr-FR')} EUR</strong></td>
                <td>
                  <span className={`badge badge-statut-${b.statut === 'valide' ? 'valide' : 'en_attente'}`}>
                    {b.statut === 'valide' ? 'Valide' : 'Brouillon'}
                  </span>
                </td>
                <td className="actions">
                  {b.statut === 'brouillon' && (
                    <button className="btn-link" onClick={() => handleValider(b.id)}>Valider</button>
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
