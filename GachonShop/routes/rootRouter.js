const express = require('express');
const router = express.Router();
const { requireLogin } = require('../lib/auth');

router.get('/', requireLogin, (req, res) => {
  res.render('mainFrame', { body: 'dashboard' });
});

module.exports = router;
