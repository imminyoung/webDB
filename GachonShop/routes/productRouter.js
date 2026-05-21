const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('../lib/db');
const { requireLogin, requireAdmin } = require('../lib/auth');

const uploadDir = path.join(__dirname, '../public/images');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

// multer - 한글 파일명 UTF-8 처리
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const decoded = Buffer.from(file.originalname, 'latin1').toString('utf8');
    const ext = path.extname(decoded);
    const base = path.basename(decoded, ext).replace(/\s+/g, '_');
    cb(null, `${Date.now()}-${base}${ext}`);
  }
});
const upload = multer({ storage });

// GET /product/category/:mainId/:subId - 카테고리별 상품 목록 (공개)
router.get('/category/:mainId/:subId', (req, res) => {
  const { mainId, subId } = req.params;
  db.query(
    'SELECT * FROM code WHERE main_id=? AND sub_id=? LIMIT 1; SELECT * FROM product WHERE main_id=? AND sub_id=? ORDER BY prod_id DESC;',
    [mainId, subId, mainId, subId],
    (err, results) => {
      if (err) return res.status(500).send('DB 오류');
      const codeInfo = results[0][0] || {};
      res.render('mainFrame', {
        body: 'product',
        products: results[1],
        categoryTitle: codeInfo.main_name && codeInfo.sub_name
          ? `${codeInfo.main_name} : ${codeInfo.sub_name}`
          : null
      });
    }
  );
});

// GET /product - 상품 목록 (관리자)
router.get('/', requireLogin, requireAdmin, (req, res) => {
  db.query('SELECT * FROM product ORDER BY prod_id DESC', (err, rows) => {
    if (err) return res.status(500).send('DB 오류');
    res.render('mainFrame', { body: 'product', products: rows });
  });
});

// GET /product/add - 추가 폼
router.get('/add', requireLogin, requireAdmin, (req, res) => {
  db.query('SELECT * FROM code ORDER BY main_id, sub_id', (err, codes) => {
    if (err) return res.status(500).send('DB 오류');
    res.render('mainFrame', { body: 'productCU', formProduct: null, formAction: '/product/add', codes });
  });
});

// GET /product/edit/:id - 수정 폼
router.get('/edit/:id', requireLogin, requireAdmin, (req, res) => {
  db.query('SELECT * FROM product WHERE prod_id=?', [req.params.id], (err, rows) => {
    if (err || rows.length === 0) return res.redirect('/product');
    db.query('SELECT * FROM code ORDER BY main_id, sub_id', (err2, codes) => {
      if (err2) return res.status(500).send('DB 오류');
      res.render('mainFrame', { body: 'productCU', formProduct: rows[0], formAction: `/product/edit/${req.params.id}`, codes });
    });
  });
});

// POST /product/add
router.post('/add', requireLogin, requireAdmin, upload.single('uploadFile'), (req, res) => {
  const { main_id, sub_id, name, price, stock, brand, supplier } = req.body;
  const image = req.file ? req.file.filename : '';
  db.query(
    'INSERT INTO product (main_id, sub_id, name, price, stock, brand, supplier, image) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [main_id, sub_id, name, price, stock, brand, supplier, image],
    (err) => {
      if (err) return res.status(500).send('DB 오류: ' + err.message);
      res.redirect('/product');
    }
  );
});

// POST /product/edit/:id
router.post('/edit/:id', requireLogin, requireAdmin, upload.single('uploadFile'), (req, res) => {
  const { main_id, sub_id, name, price, stock, brand, supplier, existing_image } = req.body;
  const image = req.file ? req.file.filename : (existing_image || '');
  db.query(
    'UPDATE product SET main_id=?, sub_id=?, name=?, price=?, stock=?, brand=?, supplier=?, image=? WHERE prod_id=?',
    [main_id, sub_id, name, price, stock, brand, supplier, image, req.params.id],
    (err) => {
      if (err) return res.status(500).send('DB 오류: ' + err.message);
      res.redirect('/product');
    }
  );
});

// POST /product/delete/:id
router.post('/delete/:id', requireLogin, requireAdmin, (req, res) => {
  db.query('DELETE FROM product WHERE prod_id=?', [req.params.id], (err) => {
    if (err) return res.status(500).send('DB 오류: ' + err.message);
    res.redirect('/product');
  });
});

module.exports = router;
