const { handleLogin, handleLogout, getUserFromCookie } = require('../lib/authHelper');
const db = require('../lib/db');

function showLoginPage(req, res, renderEJS) {
  const user = getUserFromCookie(req);
  if (user.isLoggedIn) {
    res.writeHead(302, { Location: '/' });
    res.end();
    return;
  }
  const html = renderEJS('mainFrame.ejs', { ...user, body: 'login', menus: [] });
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
}

function handleLoginSubmit(req, res, renderEJS) {
  let body = '';
  req.on('data', chunk => { body += chunk.toString(); });
  req.on('end', () => {
    const params = new URLSearchParams(body);
    const loginid = params.get('loginid') || '';
    const password = params.get('password') || '';

    const classToRole = { 'CEO': 'admin', 'MNG': 'manager', 'CST': 'customer' };

    db.query('SELECT * FROM person WHERE loginid = ? AND password = ?', [loginid, password], (err, rows) => {
      if (err) {
        console.error('DB 오류:', err);
        res.writeHead(500);
        res.end('서버 오류');
        return;
      }

      if (rows.length > 0) {
        const user = rows[0];
        const role = classToRole[user.class] || 'guest';
        handleLogin(res, user.loginid, user.name, role);
        res.writeHead(302, { Location: '/' });
        res.end();
      } else {
        const html = renderEJS('mainFrame.ejs', {
          isLoggedIn: false,
          loginid: '',
          userName: 'Guest',
          userRole: 'guest',
          body: 'login',
          menus: [],
          error: '아이디 또는 비밀번호가 올바르지 않습니다.'
        });
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(html);
      }
    });
  });
}

function handleLogoutRequest(req, res) {
  handleLogout(res);
  res.writeHead(302, { Location: '/' });
  res.end();
}

module.exports = { showLoginPage, handleLoginSubmit, handleLogoutRequest };
