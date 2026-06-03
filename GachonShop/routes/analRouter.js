const express = require('express');
const router = express.Router();
const db = require('../lib/db');
const { requireLogin } = require('../lib/auth');

// GET /anal/customer - 지역별 고객 분포 파이차트 (CEO 전용)
router.get('/customer', requireLogin, (req, res) => {
  db.query(
    `SELECT address,
            ROUND((COUNT(*) / (SELECT COUNT(*) FROM person)) * 100, 2) AS rate
     FROM person
     GROUP BY address
     ORDER BY rate DESC`,
    (err, rows) => {
      if (err) return res.status(500).send('DB 오류: ' + err.message);
      res.render('mainFrame', { body: 'customerAnal', percentage: rows });
    }
  );
});

module.exports = router;
