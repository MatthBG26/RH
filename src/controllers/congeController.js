const DemandeCongeModel = require('../models/demandeCongeModel');

const CongeController = {
  async getAll(req, res) {
    try {
      const demandes = await DemandeCongeModel.findAll();
      res.json(demandes);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Erreur lors de la recuperation des demandes' });
    }
  },

  async getByEmploye(req, res) {
    try {
      const demandes = await DemandeCongeModel.findByEmploye(req.params.employeId);
      res.json(demandes);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Erreur lors de la recuperation des demandes' });
    }
  },

  async getTypes(req, res) {
    try {
      const types = await DemandeCongeModel.getTypesConge();
      res.json(types);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Erreur lors de la recuperation des types de conge' });
    }
  },

  async create(req, res) {
    try {
      const { employe_id, type_conge_id, date_debut, date_fin } = req.body;

      if (!employe_id || !type_conge_id || !date_debut || !date_fin) {
        return res.status(400).json({ message: 'Champs obligatoires manquants' });
      }
      if (new Date(date_fin) < new Date(date_debut)) {
        return res.status(400).json({ message: 'La date de fin doit etre apres la date de debut' });
      }

      const demande = await DemandeCongeModel.create(req.body);
      res.status(201).json(demande);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Erreur lors de la creation de la demande' });
    }
  },

  async valider(req, res) {
    try {
      const { valide_par } = req.body;
      const demande = await DemandeCongeModel.updateStatut(req.params.id, 'valide', valide_par);
      if (!demande) return res.status(404).json({ message: 'Demande introuvable' });
      res.json(demande);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Erreur lors de la validation' });
    }
  },

  async refuser(req, res) {
    try {
      const { valide_par } = req.body;
      const demande = await DemandeCongeModel.updateStatut(req.params.id, 'refuse', valide_par);
      if (!demande) return res.status(404).json({ message: 'Demande introuvable' });
      res.json(demande);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Erreur lors du refus' });
    }
  },
};

module.exports = CongeController;
