import express from 'express';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    res.json({
      status: 'UP',
      timestamp: new Date().toISOString(),
      service: 'school-search-backend',
      dataSource: 'CSV files'
    });
  } catch (error) {
    res.status(503).json({
      status: 'DOWN',
      timestamp: new Date().toISOString(),
      service: 'school-search-backend',
      error: error.message
    });
  }
});

export default router;
