const BulletinPaieModel = require('../models/bulletinPaieModel');
const EmployeModel = require('../models/employeModel');

const PaieController = {
  async getAll(req, res) {
    try {
      const bulletins = await BulletinPaieModel.findAll();
      res.json(bulletins);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Erreur lors de la recuperation des bulletins' });
    }
  },

  async getByEmploye(req, res) {
    try {
      const bulletins = await BulletinPaieModel.findByEmploye(req.params.employeId);
      res.json(bulletins);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Erreur lors de la recuperation des bulletins' });
    }
  },

  async create(req, res) {
    try {
      const { employe_id, mois, salaire_brut, primes } = req.body;

      if (!employe_id || !mois || !salaire_brut) {
        return res.status(400).json({ message: 'Champs obligatoires manquants' });
      }
      if (salaire_brut <= 0) {
        return res.status(400).json({ message: 'Le salaire brut doit etre positif' });
      }

      const employe = await EmployeModel.findById(employe_id);
      if (!employe) {
        return res.status(404).json({ message: 'Employe introuvable' });
      }

      const dejaExistant = await BulletinPaieModel.existsForMonth(employe_id, mois);
      if (dejaExistant) {
        return res.status(409).json({ message: 'Un bulletin existe deja pour cet employe ce mois-ci' });
      }

      const bulletin = await BulletinPaieModel.create(req.body);
      res.status(201).json(bulletin);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Erreur lors de la creation du bulletin' });
    }
  },

  async valider(req, res) {
    try {
      const bulletin = await BulletinPaieModel.valider(req.params.id);
      if (!bulletin) return res.status(404).json({ message: 'Bulletin introuvable' });
      res.json(bulletin);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Erreur lors de la validation' });
    }
  },
};

module.exports = PaieController;
