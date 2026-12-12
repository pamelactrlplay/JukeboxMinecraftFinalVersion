const { Router } = require('express');
const TrackController = require('../controllers/trackController');
const authenticate = require('../middlewares/authenticate');
const { validateTrack, validateIdParam } = require('../middlewares/validators');

const router = Router();

// Leitura pública
router.get('/', TrackController.list);
router.get('/:id', validateIdParam, TrackController.get);

// Escrita exige login
router.post('/', authenticate, validateTrack, TrackController.create);
router.put('/:id', authenticate, validateIdParam, validateTrack, TrackController.update);
router.delete('/:id', authenticate, validateIdParam, TrackController.remove);

module.exports = router;
