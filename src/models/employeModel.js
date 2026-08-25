const pool = require('../config/db');

const EmployeModel = {
  async findAll() {
    const { rows } = await pool.query(
      `SELECT e.id, e.nom, e.prenom, e.email, e.date_embauche, e.salaire_base,
              e.role, e.actif, d.nom AS departement, e.manager_id
       FROM employe e
       LEFT JOIN departement d ON e.departement_id = d.id
       WHERE e.actif = true
       ORDER BY e.nom, e.prenom`
    );
    return rows;
  },

  async findById(id) {
    const { rows } = await pool.query(
      `SELECT e.*, d.nom AS departement_nom
       FROM employe e
       LEFT JOIN departement d ON e.departement_id = d.id
       WHERE e.id = $1`,
      [id]
    );
    return rows[0];
  },

  async findByEmail(email) {
    const { rows } = await pool.query('SELECT * FROM employe WHERE email = $1', [email]);
    return rows[0];
  },

  async create(data) {
    const {
      departement_id, manager_id, nom, prenom, email,
      mot_de_passe_hash, date_embauche, salaire_base, role,
    } = data;
    const { rows } = await pool.query(
      `INSERT INTO employe
        (departement_id, manager_id, nom, prenom, email, mot_de_passe_hash, date_embauche, salaire_base, role)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       RETURNING id, nom, prenom, email, role, date_embauche`,
      [departement_id, manager_id, nom, prenom, email, mot_de_passe_hash, date_embauche, salaire_base, role || 'employe']
    );
    return rows[0];
  },

  async update(id, data) {
    const { nom, prenom, email, departement_id, manager_id, salaire_base, role, actif } = data;
    const { rows } = await pool.query(
      `UPDATE employe SET
        nom = COALESCE($1, nom),
        prenom = COALESCE($2, prenom),
        email = COALESCE($3, email),
        departement_id = COALESCE($4, departement_id),
        manager_id = COALESCE($5, manager_id),
        salaire_base = COALESCE($6, salaire_base),
        role = COALESCE($7, role),
        actif = COALESCE($8, actif),
        updated_at = NOW()
       WHERE id = $9
       RETURNING id, nom, prenom, email, role, actif`,
      [nom, prenom, email, departement_id, manager_id, salaire_base, role, actif, id]
    );
    return rows[0];
  },

  async delete(id) {
    const { rows } = await pool.query(
      `UPDATE employe SET actif = false, updated_at = NOW() WHERE id = $1 RETURNING id`,
      [id]
    );
    return rows[0];
  },
};

module.exports = EmployeModel;
