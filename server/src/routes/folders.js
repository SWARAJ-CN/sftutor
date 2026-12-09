import express from 'express';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { buildJourney } from '../utils/journey.js';

const router = express.Router();

// Full journey: ordered folders, lessons, lock state and progress.
router.get(
  '/',
  protect,
  asyncHandler(async (req, res) => {
    const journey = await buildJourney(req.user._id);
    res.json(journey);
  })
);

router.get(
  '/:id',
  protect,
  asyncHandler(async (req, res) => {
    const journey = await buildJourney(req.user._id);
    const folder = journey.folders.find(
      (item) => String(item._id) === String(req.params.id)
    );

    if (!folder) {
      return res.status(404).json({ message: 'Folder not found.' });
    }

    res.json({ folder, summary: journey.summary });
  })
);

export default router;
