const express = require('express');
const router = express.Router();
const EmployeController = require('../controllers/employeController');

router.get('/', EmployeController.getAll);
router.get('/:id', EmployeController.getById);
router.post('/', EmployeController.create);
router.put('/:id', EmployeController.update);
router.delete('/:id', EmployeController.remove);

module.exports = router;
