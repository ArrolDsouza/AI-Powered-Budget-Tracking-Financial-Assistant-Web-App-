import express from 'express';
import { addExpense, getExpenses, getTotalExpenses } from '../controllers/expenseController.js';

const router = express.Router();

router.post('/add', addExpense);
router.get('/', getExpenses);
router.get('/total', getTotalExpenses);

export default router;