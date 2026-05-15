import pool from '../config/db.js';

export const addIncome = async (req, res) => {
  try {
    const { user_id, amount, source, month } = req.body;
    
    const result = await pool.query(
      'INSERT INTO income (user_id, amount, source, month) VALUES ($1, $2, $3, $4) RETURNING *',
      [user_id, amount, source, month]
    );
    
    res.status(201).json({
      success: true,
      message: 'Income added successfully',
      data: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error adding income',
      error: error.message
    });
  }
};

export const getIncome = async (req, res) => {
  try {
    const { user_id, month } = req.query;
    
    const result = await pool.query(
      'SELECT * FROM income WHERE user_id = $1 AND month = $2 ORDER BY date_added DESC',
      [user_id, month]
    );
    
    res.status(200).json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching income',
      error: error.message
    });
  }
};

export const getTotalIncome = async (req, res) => {
  try {
    const { user_id, month } = req.query;
    
    const result = await pool.query(
      'SELECT COALESCE(SUM(amount), 0) as total FROM income WHERE user_id = $1 AND month = $2',
      [user_id, month]
    );
    
    res.status(200).json({
      success: true,
      total: parseFloat(result.rows[0].total)
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error calculating total income',
      error: error.message
    });
  }
};