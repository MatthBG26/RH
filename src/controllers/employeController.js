const bcrypt = require('bcrypt');
const EmployeModel = require('../models/employeModel');

const EmployeController = {
  async getAll(req, res) {
    try {
      const employes = await EmployeModel.findAll();
      res.json(employes);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Erreur lors de la recuperation des employes' });
    }
  },

  async getById(req, res) {
    try {
      const employe = await EmployeModel.findById(req.params.id);
      if (!employe) return res.status(404).json({ message: 'Employe introuvable' });
      delete employe.mot_de_passe_hash;
      res.json(employe);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Erreur lors de la recuperation de l'employe" });
    }
  },

  async create(req, res) {
    try {
      const { nom, prenom, email, mot_de_passe, date_embauche, salaire_base } = req.body;

      if (!nom || !prenom || !email || !mot_de_passe || !date_embauche || !salaire_base) {
        return res.status(400).json({ message: 'Champs obligatoires manquants' });
      }
      if (salaire_base <= 0) {
        return res.status(400).json({ message: 'Le salaire doit etre positif' });
      }

      const existant = await EmployeModel.findByEmail(email);
      if (existant) {
        return res.status(409).json({ message: 'Un employe avec cet email existe deja' });
      }

      const mot_de_passe_hash = await bcrypt.hash(mot_de_passe, 10);
      const employe = await EmployeModel.create({ ...req.body, mot_de_passe_hash });
      res.status(201).json(employe);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Erreur lors de la creation de l'employe" });
    }
  },

  async update(req, res) {
    try {
      const employe = await EmployeModel.update(req.params.id, req.body);
      if (!employe) return res.status(404).json({ message: 'Employe introuvable' });
      res.json(employe);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Erreur lors de la mise a jour' });
    }
  },

  async remove(req, res) {
    try {
      const result = await EmployeModel.delete(req.params.id);
      if (!result) return res.status(404).json({ message: 'Employe introuvable' });
      res.json({ message: 'Employe desactive avec succes' });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Erreur lors de la suppression' });
    }
  },
};

module.exports = EmployeController;
