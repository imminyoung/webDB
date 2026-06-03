const express = require('express');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
const path = require('path');
const mysql = require('mysql2');

const { getUserFromSession } = require('./lib/auth');
const { getMenuByRole } = require('./lib/menuGenerator');
const db = require('./lib/db');

const authRouter = require('./routes/authRouter');
const codeRouter = require('./routes/codeRouter');
const productRouter = require('./routes/productRouter');
const personRouter = require('./routes/personRouter');
const boardRouter = require('./routes/boardRouter');
const purchaseRouter = require('./routes/purchaseRouter');
const tableRouter = require('./routes/tableRouter');
const analRouter = require('./routes/analRouter');
const rootRouter = require('./routes/rootRouter');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// 세션 스토어 (별도 mysql2 풀 사용)
const options = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'root',
  database: 'webdb2026'
});

const sessionStore = new MySQLStore({}, options);

app.use(session({
  secret: 'keyboard cat',
  resave: false,
  saveUninitialized: true,
  store: sessionStore,
  cookie: { maxAge: 3600000 }
}));

// 모든 요청에 사용자 정보·메뉴·boardtypes·codes 주입
app.use((req, res, next) => {
  const user = getUserFromSession(req);
  const menus = getMenuByRole(user.userRole);
  db.query('SELECT * FROM boardtype; SELECT * FROM code ORDER BY main_id, sub_id;', (err, results) => {
    Object.assign(res.locals, user, {
      menus,
      boardtypes: err ? [] : results[0],
      codes:      err ? [] : results[1]
    });
    next();
  });
});

app.use('/auth', authRouter);
app.use('/code', codeRouter);
app.use('/product', productRouter);
app.use('/person', personRouter);
app.use('/board', boardRouter);
app.use('/purchase', purchaseRouter);
app.use('/table', tableRouter);
app.use('/anal', analRouter);
app.use('/', rootRouter);

app.listen(3000, () => console.log('서버 시작: http://localhost:3000'));
