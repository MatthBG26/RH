const express = require('express');
const router = express.Router();
const PaieController = require('../controllers/paieController');

router.get('/', PaieController.getAll);
router.get('/employe/:employeId', PaieController.getByEmploye);
router.post('/', PaieController.create);
router.put('/:id/valider', PaieController.valider);

module.exports = router;
