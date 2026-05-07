const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const { getUserFromCookie } = require('./lib/authHelper');
const { getMenuByRole } = require('./lib/menuGenerator');
const { showLoginPage, handleLoginSubmit, handleLogoutRequest } = require('./routes/authRouter');

const PORT = 3000;

// EJS 렌더러 (간단 구현)
function renderEJS(templateName, context = {}) {
  const filePath = path.join(__dirname, 'views', templateName);
  let template = fs.readFileSync(filePath, 'utf-8');

  // <%- include(body) %> 처리
  template = template.replace(/<%[-]\s*include\(\s*(.*?)\s*\)\s*%>/g, (match, bodyVar) => {
    const bodyName = bodyVar.replace(/['"]/g, '').trim();
    const bodyValue = context[bodyName] || bodyName;
    const bodyPath = path.join(__dirname, 'views', `${bodyValue}.ejs`);
    return fs.readFileSync(bodyPath, 'utf-8');
  });

  // EJS 처리: 전체 템플릿을 함수로 변환
  const keys = Object.keys(context);
  const values = Object.values(context);

  // forEach, if 등 <% %> 블록을 처리하기 위해 함수 생성 방식 사용
  const lines = [];
  lines.push('let __html = "";');

  const parts = template.split(/(<%-[\s\S]*?%>|<%=[\s\S]*?%>|<%[\s\S]*?%>)/);
  for (const part of parts) {
    if (part.startsWith('<%-')) {
      // raw HTML 출력
      const expr = part.slice(3, -2).trim();
      lines.push(`__html += (${expr}) != null ? (${expr}) : '';`);
    } else if (part.startsWith('<%=')) {
      // 이스케이프 출력
      const expr = part.slice(3, -2).trim();
      lines.push(`__html += escape(${expr});`);
    } else if (part.startsWith('<%')) {
      // 코드 실행
      const code = part.slice(2, -2);
      lines.push(code);
    } else {
      // 일반 텍스트
      lines.push(`__html += ${JSON.stringify(part)};`);
    }
  }
  lines.push('return __html;');

  function escape(val) {
    if (val == null) return '';
    return String(val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  try {
    const fn = new Function('escape', ...keys, lines.join('\n'));
    return fn(escape, ...values);
  } catch (e) {
    console.error('[renderEJS Error]', e.message);
    return `<pre>Template Error: ${e.message}</pre>`;
  }
}

// MIME 타입
const mimeTypes = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

// 정적 파일 서빙
function serveStatic(req, res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = mimeTypes[ext] || 'application/octet-stream';
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not Found');
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(data);
    }
  });
}

// 메인 페이지 렌더링
function serveDashboard(req, res) {
  const user = getUserFromCookie(req);
  const menus = getMenuByRole(user.userRole);
  const html = renderEJS('mainFrame.ejs', { ...user, menus, body: 'dashboard' });
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
}

// 서버 생성
const server = http.createServer((req, res) => {
  const pathname = url.parse(req.url).pathname;

  // 정적 파일
  if (pathname.startsWith('/css/') || pathname.startsWith('/js/') || pathname.startsWith('/image/')) {
    return serveStatic(req, res, path.join(__dirname, 'public', pathname));
  }

  // 라우팅
  if (pathname === '/auth/login' && req.method === 'GET') {
    showLoginPage(req, res, renderEJS);
  } else if (pathname === '/auth/login' && req.method === 'POST') {
    handleLoginSubmit(req, res, renderEJS);
  } else if (pathname === '/auth/logout') {
    handleLogoutRequest(req, res);
  } else if (pathname === '/') {
    const user = getUserFromCookie(req);
    if (!user.isLoggedIn) {
      res.writeHead(302, { Location: '/auth/login' });
      res.end();
      return;
    }
    serveDashboard(req, res);
  } else {
    res.writeHead(404);
    res.end('Not Found');
  }
});
server.listen(3000, () => console.log('http://localhost:3000'));