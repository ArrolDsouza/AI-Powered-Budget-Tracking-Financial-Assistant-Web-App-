import pool from '../config/db.js';

export const addExpense = async (req, res) => {
  try {
    const { user_id, category, amount, description, date_spent, month } = req.body;
    
    const result = await pool.query(
      'INSERT INTO expenses (user_id, category, amount, description, date_spent, month) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [user_id, category, amount, description, date_spent, month]
    );
    
    res.status(201).json({
      success: true,
      message: 'Expense added successfully',
      data: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error adding expense',
      error: error.message
    });
  }
};

export const getExpenses = async (req, res) => {
  try {
    const { user_id, month } = req.query;
    
    const result = await pool.query(
      'SELECT * FROM expenses WHERE user_id = $1 AND month = $2 ORDER BY date_spent DESC',
      [user_id, month]
    );
    
    res.status(200).json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching expenses',
      error: error.message
    });
  }
};

export const getTotalExpenses = async (req, res) => {
  try {
    const { user_id, month } = req.query;
    
    const result = await pool.query(
      'SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE user_id = $1 AND month = $2',
      [user_id, month]
    );
    
    res.status(200).json({
      success: true,
      total: parseFloat(result.rows[0].total)
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error calculating total expenses',
      error: error.message
    });
  }
};