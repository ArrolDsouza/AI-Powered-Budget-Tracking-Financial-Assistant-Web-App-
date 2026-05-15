import pool from '../config/db.js';

export const setBudget = async (req, res) => {
  try {
    const { user_id, category, planned_amount, month } = req.body;
    
    const result = await pool.query(
      `INSERT INTO budget (user_id, category, planned_amount, month) 
       VALUES ($1, $2, $3, $4) 
       ON CONFLICT (user_id, category, month) 
       DO UPDATE SET planned_amount = $3 
       RETURNING *`,
      [user_id, category, planned_amount, month]
    );
    
    res.status(201).json({
      success: true,
      message: 'Budget set successfully',
      data: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error setting budget',
      error: error.message
    });
  }
};

export const getBudget = async (req, res) => {
  try {
    const { user_id, month } = req.query;
    
    const result = await pool.query(
      'SELECT * FROM budget WHERE user_id = $1 AND month = $2 ORDER BY category',
      [user_id, month]
    );
    
    res.status(200).json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching budget',
      error: error.message
    });
  }
};

export const getComparison = async (req, res) => {
  try {
    const { user_id, month } = req.query;
    
    const result = await pool.query(
      `SELECT 
        b.category,
        b.planned_amount,
        COALESCE(SUM(e.amount), 0) AS actual_amount,
        (b.planned_amount - COALESCE(SUM(e.amount), 0)) AS difference,
        CASE 
          WHEN COALESCE(SUM(e.amount), 0) > b.planned_amount THEN 'over'
          WHEN COALESCE(SUM(e.amount), 0) < b.planned_amount THEN 'under'
          ELSE 'exact'
        END as status
      FROM budget b
      LEFT JOIN expenses e 
        ON b.category = e.category 
        AND b.month = e.month 
        AND b.user_id = e.user_id
      WHERE b.user_id = $1 AND b.month = $2
      GROUP BY b.category, b.planned_amount
      ORDER BY b.category`,
      [user_id, month]
    );
    
    res.status(200).json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching comparison',
      error: error.message
    });
  }
};