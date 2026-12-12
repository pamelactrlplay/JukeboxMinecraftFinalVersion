const { Router } = require('express');
const authRoutes = require('./authRoutes');
const trackRoutes = require('./trackRoutes');

const router = Router();

router.use('/auth', authRoutes);
router.use('/tracks', trackRoutes);

module.exports = router;
