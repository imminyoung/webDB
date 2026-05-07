function parseCookies(req) {
  const cookies = {};
  const cookieHeader = req.headers.cookie || '';
  cookieHeader.split(';').forEach(cookie => {
    const [name, ...rest] = cookie.trim().split('=');
    if (name) cookies[name.trim()] = decodeURIComponent(rest.join('='));
  });
  return cookies;
}

function getUserFromCookie(req) {
  const cookies = parseCookies(req);
  const loginid = cookies['loginid'] || '';
  const userName = cookies['userName'] || 'Guest';
  const userRole = cookies['userRole'] || 'guest';
  const isLoggedIn = !!loginid;
  return { isLoggedIn, loginid, userName, userRole };
}

function setCookie(res, name, value, options = {}) {
  let cookie = `${name}=${encodeURIComponent(value)}`;
  if (options.maxAge) cookie += `; Max-Age=${options.maxAge}`;
  if (options.path) cookie += `; Path=${options.path}`;
  if (options.httpOnly) cookie += '; HttpOnly';

  const existing = res.getHeader('Set-Cookie') || [];
  const list = Array.isArray(existing) ? existing : [existing];
  res.setHeader('Set-Cookie', [...list, cookie]);
}

function handleLogin(res, loginid, userName, userRole) {
  const opts = { maxAge: 3600, path: '/' };
  setCookie(res, 'loginid', loginid, opts);
  setCookie(res, 'userName', userName, opts);
  setCookie(res, 'userRole', userRole, opts);
}

function handleLogout(res) {
  const opts = { maxAge: 0, path: '/' };
  setCookie(res, 'loginid', '', opts);
  setCookie(res, 'userName', '', opts);
  setCookie(res, 'userRole', '', opts);
}

module.exports = { parseCookies, getUserFromCookie, setCookie, handleLogin, handleLogout };
