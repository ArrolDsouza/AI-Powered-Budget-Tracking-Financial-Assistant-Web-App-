import express from 'express';
import { addIncome, getIncome, getTotalIncome } from '../controllers/incomeController.js';

const router = express.Router();

router.post('/add', addIncome);
router.get('/', getIncome);
router.get('/total', getTotalIncome);

export default router;