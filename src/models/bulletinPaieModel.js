const pool = require('../config/db');

const TAUX_COTISATIONS = 0.22; // 22% de cotisations sociales (simplifie)

const BulletinPaieModel = {
  async findAll() {
    const { rows } = await pool.query(
      `SELECT bp.*, e.nom AS employe_nom, e.prenom AS employe_prenom
       FROM bulletin_paie bp
       JOIN employe e ON bp.employe_id = e.id
       ORDER BY bp.mois DESC, e.nom`
    );
    return rows;
  },

  async findByEmploye(employeId) {
    const { rows } = await pool.query(
      `SELECT * FROM bulletin_paie WHERE employe_id = $1 ORDER BY mois DESC`,
      [employeId]
    );
    return rows;
  },

  async findById(id) {
    const { rows } = await pool.query('SELECT * FROM bulletin_paie WHERE id = $1', [id]);
    return rows[0];
  },

  async existsForMonth(employeId, mois) {
    const { rows } = await pool.query(
      'SELECT id FROM bulletin_paie WHERE employe_id = $1 AND mois = $2',
      [employeId, mois]
    );
    return rows[0];
  },

  calculerSalaireNet(salaireBrut, primes) {
    const brutTotal = Number(salaireBrut) + Number(primes || 0);
    const cotisations = Math.round(brutTotal * TAUX_COTISATIONS * 100) / 100;
    const salaireNet = Math.round((brutTotal - cotisations) * 100) / 100;
    return { cotisations, salaireNet, brutTotal };
  },

  async create({ employe_id, mois, salaire_brut, primes }) {
    const { cotisations, salaireNet } = this.calculerSalaireNet(salaire_brut, primes);
    const { rows } = await pool.query(
      `INSERT INTO bulletin_paie (employe_id, mois, salaire_brut, primes, cotisations, salaire_net)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [employe_id, mois, salaire_brut, primes || 0, cotisations, salaireNet]
    );
    return rows[0];
  },

  async valider(id) {
    const { rows } = await pool.query(
      `UPDATE bulletin_paie SET statut = 'valide' WHERE id = $1 RETURNING *`,
      [id]
    );
    return rows[0];
  },
};

module.exports = BulletinPaieModel;
