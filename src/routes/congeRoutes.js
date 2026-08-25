const express = require('express');
const router = express.Router();
const CongeController = require('../controllers/congeController');

router.get('/', CongeController.getAll);
router.get('/types', CongeController.getTypes);
router.get('/employe/:employeId', CongeController.getByEmploye);
router.post('/', CongeController.create);
router.put('/:id/valider', CongeController.valider);
router.put('/:id/refuser', CongeController.refuser);

module.exports = router;
