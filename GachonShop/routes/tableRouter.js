const express = require('express');
const router = express.Router();
const db = require('../lib/db');
const { requireLogin, requireAdmin } = require('../lib/auth');

router.use(requireLogin, requireAdmin);

// GET /table - 테이블 목록
router.get('/', (req, res) => {
  db.query(
    `SELECT TABLE_NAME, TABLE_COMMENT
     FROM INFORMATION_SCHEMA.TABLES
     WHERE table_schema = 'webdb2026'
     ORDER BY TABLE_NAME`,
    (err, rows) => {
      if (err) return res.status(500).send('DB 오류: ' + err.message);
      res.render('mainFrame', { body: 'tableManage', tables: rows });
    }
  );
});

// GET /table/view/:tableName - 테이블 상세 (컬럼+데이터)
router.get('/view/:tableName', (req, res) => {
  const tableName = req.params.tableName.replace(/[^a-zA-Z0-9_]/g, '');
  db.query(
    `SELECT COLUMN_NAME, COLUMN_COMMENT
     FROM information_schema.columns
     WHERE table_schema = 'webdb2026' AND table_name = ?
     ORDER BY ORDINAL_POSITION;
     SELECT * FROM \`${tableName}\`;`,
    [tableName],
    (err, results) => {
      if (err) return res.status(500).send('DB 오류: ' + err.message);
      res.render('mainFrame', {
        body: 'tableView',
        tableName,
        columns: results[0],
        rows:    results[1]
      });
    }
  );
});

module.exports = router;
