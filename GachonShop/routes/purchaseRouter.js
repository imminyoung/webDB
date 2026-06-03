const express = require('express');
const router = express.Router();
const db = require('../lib/db');
const { requireLogin } = require('../lib/auth');

// GET /purchase/detail/:prodId - 구매 상세 폼 (결제·장바구니 선택)
router.get('/detail/:prodId', requireLogin, (req, res) => {
  db.query('SELECT * FROM product WHERE prod_id=?', [req.params.prodId], (err, rows) => {
    if (err || rows.length === 0) return res.redirect('/');
    res.render('mainFrame', { body: 'purchaseDetail', product: rows[0] });
  });
});

// POST /purchase/ - 결제 (purchase INSERT)
router.post('/', requireLogin, (req, res) => {
  const { prod_id, qty, price } = req.body;
  const loginid = req.session.loginid;
  const date = new Date().toISOString().slice(0, 19).replace('T', ' ');
  const qtyNum = parseInt(qty) || 1;
  const priceNum = parseInt(price) || 0;
  const total = priceNum * qtyNum;
  const point = Math.floor(total * 0.005);
  db.query(
    'INSERT INTO purchase (loginid, prod_id, date, price, point, qty, total, payYN, cancel) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [loginid, prod_id, date, priceNum, point, qtyNum, total, 'N', 'N'],
    (err) => {
      if (err) return res.status(500).send('DB 오류: ' + err.message);
      res.redirect('/purchase');
    }
  );
});

// GET /purchase/ - 내 구매 목록
router.get('/', requireLogin, (req, res) => {
  db.query(
    `SELECT pu.*, p.name AS prod_name, p.image
     FROM purchase pu INNER JOIN product p ON pu.prod_id = p.prod_id
     WHERE pu.loginid = ? ORDER BY pu.purchase_id DESC`,
    [req.session.loginid],
    (err, rows) => {
      if (err) return res.status(500).send('DB 오류');
      res.render('mainFrame', { body: 'purchase', purchases: rows });
    }
  );
});

// GET /purchase/cancel/:id - 구매 취소 (cancel = 'Y')
router.get('/cancel/:id', requireLogin, (req, res) => {
  db.query(
    "UPDATE purchase SET cancel='Y' WHERE purchase_id=? AND loginid=?",
    [req.params.id, req.session.loginid],
    (err) => {
      if (err) return res.status(500).send('DB 오류');
      res.redirect('/purchase');
    }
  );
});

// POST /purchase/addcart - 장바구니 추가 (중복 방지)
router.post('/addcart', requireLogin, (req, res) => {
  const { prod_id } = req.body;
  const loginid = req.session.loginid;
  const date = new Date().toISOString().slice(0, 19).replace('T', ' ');
  db.query('SELECT cart_id FROM cart WHERE loginid=? AND prod_id=?', [loginid, prod_id], (err, rows) => {
    if (err) return res.status(500).send('DB 오류');
    if (rows.length > 0) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(`<script>alert("장바구니에 이미 있는 상품입니다.");location.href='/purchase/cart';</script>`);
    }
    db.query('INSERT INTO cart (loginid, prod_id, date) VALUES (?, ?, ?)', [loginid, prod_id, date], (err2) => {
      if (err2) return res.status(500).send('DB 오류');
      res.redirect('/purchase/cart');
    });
  });
});

// GET /purchase/cart - 내 장바구니
router.get('/cart', requireLogin, (req, res) => {
  db.query(
    `SELECT c.cart_id, c.prod_id, c.date, p.name, p.price, p.image
     FROM cart c INNER JOIN product p ON c.prod_id = p.prod_id
     WHERE c.loginid = ? ORDER BY c.cart_id DESC`,
    [req.session.loginid],
    (err, rows) => {
      if (err) return res.status(500).send('DB 오류');
      res.render('mainFrame', { body: 'cart', cartItems: rows });
    }
  );
});

// POST /purchase/cartdelete - 장바구니 선택 삭제
router.post('/cartdelete', requireLogin, (req, res) => {
  let cart_ids = req.body.cart_ids;
  if (!cart_ids) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(`<script>alert("삭제할 상품을 선택해 주세요.");location.href='/purchase/cart';</script>`);
  }
  if (!Array.isArray(cart_ids)) cart_ids = [cart_ids];
  const ph = cart_ids.map(() => '?').join(',');
  db.query(`DELETE FROM cart WHERE cart_id IN (${ph}) AND loginid=?`, [...cart_ids, req.session.loginid], (err) => {
    if (err) return res.status(500).send('DB 오류');
    res.redirect('/purchase/cart');
  });
});

// POST /purchase/cartbuy - 장바구니 선택 결제
router.post('/cartbuy', requireLogin, (req, res) => {
  let cart_ids = req.body.cart_ids;
  if (!cart_ids) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(`<script>alert("구매할 상품을 선택해 주세요.");location.href='/purchase/cart';</script>`);
  }
  if (!Array.isArray(cart_ids)) cart_ids = [cart_ids];

  const loginid = req.session.loginid;
  const date = new Date().toISOString().slice(0, 19).replace('T', ' ');
  const ph = cart_ids.map(() => '?').join(',');

  db.query(
    `SELECT c.cart_id, c.prod_id, p.price FROM cart c INNER JOIN product p ON c.prod_id = p.prod_id WHERE c.cart_id IN (${ph}) AND c.loginid=?`,
    [...cart_ids, loginid],
    (err, rows) => {
      if (err) return res.status(500).send('DB 오류');

      const insertValues = rows.map(r => {
        const qty = parseInt(req.body[`qty_${r.cart_id}`]) || 1;
        const total = r.price * qty;
        const point = Math.floor(total * 0.005);
        return [loginid, r.prod_id, date, r.price, point, qty, total, 'N', 'N'];
      });

      if (insertValues.length === 0) return res.redirect('/purchase/cart');

      const insertPh = insertValues.map(() => '(?,?,?,?,?,?,?,?,?)').join(',');
      db.query(
        `INSERT INTO purchase (loginid, prod_id, date, price, point, qty, total, payYN, cancel) VALUES ${insertPh}`,
        insertValues.flat(),
        (err2) => {
          if (err2) return res.status(500).send('DB 오류: ' + err2.message);
          db.query(`DELETE FROM cart WHERE cart_id IN (${ph}) AND loginid=?`, [...cart_ids, loginid], (err3) => {
            if (err3) return res.status(500).send('DB 오류');
            res.redirect('/purchase');
          });
        }
      );
    }
  );
});

module.exports = router;
