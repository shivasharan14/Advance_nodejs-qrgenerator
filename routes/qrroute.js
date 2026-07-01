const express = require('express')

const router= express.Router()

const qrController = require('../controllers/qrController');

router.post('/generate', qrController.generateQR);

router.post('/scan', qrController.scanQR);

router.get('/list', qrController.listAllQR);
router.post('/delete', qrController.deleteQR);

module.exports = router;