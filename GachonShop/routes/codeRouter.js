const express = require('express');
const router = express.Router();
const db = require('../lib/db');
const { requireLogin, requireAdmin } = require('../lib/auth');

router.use(requireLogin, requireAdmin);

// GET /code - 코드 목록
router.get('/', (req, res) => {
  db.query('SELECT * FROM code ORDER BY main_id, sub_id, start', (err, rows) => {
    if (err) return res.status(500).send('DB 오류');
    res.render('mainFrame', { body: 'code', codes: rows });
  });
});

// GET /code/add - 추가 폼
router.get('/add', (req, res) => {
  res.render('mainFrame', { body: 'codeCU', formCode: null, formAction: '/code/add' });
});

// GET /code/edit - 수정 폼 (4개 키: main, sub, start, end)
router.get('/edit', (req, res) => {
  const { main, sub, start, end } = req.query;
  db.query(
    'SELECT * FROM code WHERE main_id=? AND sub_id=? AND start=? AND end=?',
    [main, sub, start, end],
    (err, rows) => {
      if (err || rows.length === 0) return res.redirect('/code');
      res.render('mainFrame', {
        body: 'codeCU',
        formCode: rows[0],
        formAction: `/code/edit?main=${main}&sub=${sub}&start=${start}&end=${end}`
      });
    }
  );
});

// POST /code/add
router.post('/add', (req, res) => {
  const { main_id, sub_id, start, end, main_name, sub_name } = req.body;
  db.query(
    'INSERT INTO code (main_id, sub_id, start, end, main_name, sub_name) VALUES (?, ?, ?, ?, ?, ?)',
    [main_id, sub_id, start, end, main_name, sub_name],
    (err) => {
      if (err) return res.status(500).send('DB 오류: ' + err.message);
      res.redirect('/code');
    }
  );
});

// POST /code/edit
router.post('/edit', (req, res) => {
  const { main, sub, start, end } = req.query;
  const { main_name, sub_name } = req.body;
  db.query(
    'UPDATE code SET main_name=?, sub_name=? WHERE main_id=? AND sub_id=? AND start=? AND end=?',
    [main_name, sub_name, main, sub, start, end],
    (err) => {
      if (err) return res.status(500).send('DB 오류: ' + err.message);
      res.redirect('/code');
    }
  );
});

// POST /code/delete
router.post('/delete', (req, res) => {
  const { main, sub, start, end } = req.body;
  db.query(
    'DELETE FROM code WHERE main_id=? AND sub_id=? AND start=? AND end=?',
    [main, sub, start, end],
    (err) => {
      if (err) return res.status(500).send('DB 오류: ' + err.message);
      res.redirect('/code');
    }
  );
});

module.exports = router;
