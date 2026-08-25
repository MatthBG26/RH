const pool = require('../config/db');

const DemandeCongeModel = {
  async findAll() {
    const { rows } = await pool.query(
      `SELECT dc.id, dc.date_debut, dc.date_fin, dc.statut, dc.commentaire, dc.created_at,
              e.nom AS employe_nom, e.prenom AS employe_prenom, e.id AS employe_id,
              tc.libelle AS type_conge,
              v.nom AS valide_par_nom, v.prenom AS valide_par_prenom
       FROM demande_conge dc
       JOIN employe e ON dc.employe_id = e.id
       JOIN type_conge tc ON dc.type_conge_id = tc.id
       LEFT JOIN employe v ON dc.valide_par = v.id
       ORDER BY dc.created_at DESC`
    );
    return rows;
  },

  async findByEmploye(employeId) {
    const { rows } = await pool.query(
      `SELECT dc.*, tc.libelle AS type_conge
       FROM demande_conge dc
       JOIN type_conge tc ON dc.type_conge_id = tc.id
       WHERE dc.employe_id = $1
       ORDER BY dc.created_at DESC`,
      [employeId]
    );
    return rows;
  },

  async findById(id) {
    const { rows } = await pool.query('SELECT * FROM demande_conge WHERE id = $1', [id]);
    return rows[0];
  },

  async create(data) {
    const { employe_id, type_conge_id, date_debut, date_fin, commentaire } = data;
    const { rows } = await pool.query(
      `INSERT INTO demande_conge (employe_id, type_conge_id, date_debut, date_fin, commentaire)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [employe_id, type_conge_id, date_debut, date_fin, commentaire || null]
    );
    return rows[0];
  },

  async updateStatut(id, statut, valide_par) {
    const { rows } = await pool.query(
      `UPDATE demande_conge
       SET statut = $1, valide_par = $2, updated_at = NOW()
       WHERE id = $3
       RETURNING *`,
      [statut, valide_par, id]
    );
    return rows[0];
  },

  async getTypesConge() {
    const { rows } = await pool.query('SELECT * FROM type_conge ORDER BY libelle');
    return rows;
  },

  async getSoldeByEmploye(employeId, typeCongeId) {
    // Calcule les jours déjà pris (demandes validées) pour un type de congé donné cette année
    const { rows } = await pool.query(
      `SELECT COALESCE(SUM(date_fin - date_debut + 1), 0) AS jours_pris
       FROM demande_conge
       WHERE employe_id = $1
         AND type_conge_id = $2
         AND statut = 'valide'
         AND EXTRACT(YEAR FROM date_debut) = EXTRACT(YEAR FROM CURRENT_DATE)`,
      [employeId, typeCongeId]
    );
    return rows[0];
  },
};

module.exports = DemandeCongeModel;
