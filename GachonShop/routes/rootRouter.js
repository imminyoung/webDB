const express = require('express');
const router = express.Router();
const db = require('../lib/db');
const sanitizeHtml = require('sanitize-html');
const { requireLogin, requireAdmin } = require('../lib/auth');

// GET / - 메인 상품 목록 (공개)
router.get('/', (req, res) => {
  db.query('SELECT * FROM product ORDER BY prod_id DESC', (err, products) => {
    if (err) return res.status(500).send('DB 오류');
    res.render('mainFrame', { body: 'product', products, categoryTitle: null });
  });
});

// GET /category/:mainId/:subId - 카테고리별 상품 목록 (공개)
router.get('/category/:mainId/:subId', (req, res) => {
  const { mainId, subId } = req.params;
  db.query(
    'SELECT * FROM code WHERE main_id=? AND sub_id=? LIMIT 1; SELECT * FROM product WHERE main_id=? AND sub_id=? ORDER BY prod_id DESC;',
    [mainId, subId, mainId, subId],
    (err, results) => {
      if (err) return res.status(500).send('DB 오류');
      const codeInfo = results[0][0] || {};
      const categoryTitle = codeInfo.main_name ? `${codeInfo.main_name} : ${codeInfo.sub_name}` : null;
      res.render('mainFrame', { body: 'product', products: results[1], categoryTitle });
    }
  );
});

// POST /search - 상품 검색 (공개)
router.post('/search', (req, res) => {
  const keyword = sanitizeHtml(req.body.search || '');
  const like = `%${keyword}%`;
  db.query(
    'SELECT * FROM product WHERE name LIKE ? OR brand LIKE ? OR supplier LIKE ? ORDER BY prod_id DESC',
    [like, like, like],
    (err, products) => {
      if (err) return res.status(500).send('DB 오류');
      res.render('mainFrame', { body: 'product', products, categoryTitle: `검색: "${keyword}"` });
    }
  );
});

// GET /detail/:prodId - 상품 상세 (공개)
router.get('/detail/:prodId', (req, res) => {
  db.query('SELECT * FROM product WHERE prod_id=?', [req.params.prodId], (err, rows) => {
    if (err || rows.length === 0) return res.redirect('/');
    res.render('mainFrame', { body: 'productDetail', product: rows[0] });
  });
});

// ── 관리자 전용 라우트 ──────────────────────────────────────────

// GET /cartview
router.get('/cartview', requireLogin, requireAdmin, (req, res) => {
  db.query(
    `SELECT c.cart_id, c.loginid, pe.name, c.date, p.name AS prod_name, p.prod_id
     FROM cart c
     INNER JOIN product p ON c.prod_id = p.prod_id
     INNER JOIN person pe ON c.loginid = pe.loginid
     ORDER BY c.cart_id DESC`,
    (err, rows) => {
      if (err) return res.status(500).send('DB 오류');
      res.render('mainFrame', { body: 'cartView', carts: rows });
    }
  );
});

// GET /cartupdate/:id
router.get('/cartupdate/:id', requireLogin, requireAdmin, (req, res) => {
  db.query('SELECT * FROM cart WHERE cart_id=?', [req.params.id], (err, rows) => {
    if (err || rows.length === 0) return res.redirect('/cartview');
    db.query(
      'SELECT loginid FROM person ORDER BY loginid; SELECT prod_id, name FROM product ORDER BY name;',
      (err2, results) => {
        if (err2) return res.status(500).send('DB 오류');
        res.render('mainFrame', { body: 'cartU', cart: rows[0], persons: results[0], products: results[1] });
      }
    );
  });
});

// POST /cartupdate/:id
router.post('/cartupdate/:id', requireLogin, requireAdmin, (req, res) => {
  const { loginid, prod_id } = req.body;
  db.query('UPDATE cart SET loginid=?, prod_id=? WHERE cart_id=?',
    [loginid, prod_id, req.params.id],
    (err) => {
      if (err) return res.status(500).send('DB 오류');
      res.redirect('/cartview');
    }
  );
});

// GET /cartdelete/:id
router.get('/cartdelete/:id', requireLogin, requireAdmin, (req, res) => {
  db.query('DELETE FROM cart WHERE cart_id=?', [req.params.id], (err) => {
    if (err) return res.status(500).send('DB 오류');
    res.redirect('/cartview');
  });
});

// GET /purchaseview
router.get('/purchaseview', requireLogin, requireAdmin, (req, res) => {
  db.query(
    `SELECT pu.*, p.name AS prod_name, pe.name FROM purchase pu
     INNER JOIN product p ON pu.prod_id = p.prod_id
     INNER JOIN person pe ON pu.loginid = pe.loginid
     ORDER BY pu.purchase_id DESC`,
    (err, rows) => {
      if (err) return res.status(500).send('DB 오류');
      res.render('mainFrame', { body: 'purchaseView', purchases: rows });
    }
  );
});

// GET /purchaseupdate/:id
router.get('/purchaseupdate/:id', requireLogin, requireAdmin, (req, res) => {
  db.query('SELECT * FROM purchase WHERE purchase_id=?', [req.params.id], (err, rows) => {
    if (err || rows.length === 0) return res.redirect('/purchaseview');
    db.query(
      'SELECT loginid FROM person ORDER BY loginid; SELECT prod_id, name FROM product ORDER BY name;',
      (err2, results) => {
        if (err2) return res.status(500).send('DB 오류');
        res.render('mainFrame', { body: 'purchaseU', purchase: rows[0], persons: results[0], products: results[1] });
      }
    );
  });
});

// POST /purchaseupdate/:id
router.post('/purchaseupdate/:id', requireLogin, requireAdmin, (req, res) => {
  const { loginid, prod_id, qty, price, total, payYN, cancel } = req.body;
  db.query(
    'UPDATE purchase SET loginid=?, prod_id=?, qty=?, price=?, total=?, payYN=?, cancel=? WHERE purchase_id=?',
    [loginid, prod_id, qty, price, total, payYN || 'N', cancel || 'N', req.params.id],
    (err) => {
      if (err) return res.status(500).send('DB 오류');
      res.redirect('/purchaseview');
    }
  );
});

// GET /purchasedelete/:id
router.get('/purchasedelete/:id', requireLogin, requireAdmin, (req, res) => {
  db.query('DELETE FROM purchase WHERE purchase_id=?', [req.params.id], (err) => {
    if (err) return res.status(500).send('DB 오류');
    res.redirect('/purchaseview');
  });
});

module.exports = router;
