import express from 'express';
import { setBudget, getBudget, getComparison } from '../controllers/budgetController.js';

const router = express.Router();

router.post('/set', setBudget);
router.get('/', getBudget);
router.get('/comparison', getComparison);

export default router;