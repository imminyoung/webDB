const db = require('./db');
const sanitizeHtml = require('sanitize-html');

const roleMap = { 'MNG': 'admin', 'CEO': 'ceo', 'CST': 'customer', 'NON': 'guest' };

// main.js 미들웨어용: res.locals에 주입할 사용자 정보 반환
function getUserFromSession(req) {
    if (req.session && req.session.is_logined) {
        return {
            userName: req.session.name,
            loginid: req.session.loginid,
            isLoggedIn: true,
            cls: req.session.cls,
            userRole: roleMap[req.session.cls] || 'guest'
        };
    }
    return { userName: 'Guest', loginid: '', isLoggedIn: false, cls: 'NON', userRole: 'guest' };
}

// authRouter용: 로그인 페이지 렌더링
const login = (req, res) => {
    res.render('mainFrame', { body: 'login' });
};

// 가이드 이미지의 핵심 로직: 세션에서 사용자 정보 추출 [cite: 1125, 1183]
function authIsOwner(req, res) {
    var name = 'Guest';
    var login = false;
    var cls = 'NON';
    
    // 이미지상 변수명: req.session.is_logined [cite: 1131, 1187]
    if (req.session.is_logined) {
        name = req.session.name;
        login = true;
        cls = req.session.cls;
    }
    return { name, login, cls };
}

// 미들웨어: 로그인 여부 확인
function requireLogin(req, res, next) {
    if (!req.session || !req.session.is_logined) {
        return res.redirect('/auth/login');
    }
    next();
}

// 미들웨어: 관리자 권한 확인 (이미지상 관리자 코드는 'MNG') [cite: 1163, 785]
function requireAdmin(req, res, next) {
    if (!req.session || req.session.cls !== 'MNG') {
        return res.status(403).send('<h1>접근 권한이 없습니다.</h1>');
    }
    next();
}

// 로그인 처리 로직 (가이드 이미지 기준) [cite: 1151]
const login_process = (req, res) => {
    var post = req.body;
    var sntzedLoginid = sanitizeHtml(post.loginid);
    var sntzedPassword = sanitizeHtml(post.password);

    db.query('select count(*) as num from person where loginid = ? and password = ?',
        [sntzedLoginid, sntzedPassword], (error, results) => {
            if (results[0].num === 1) {
                db.query('select name, `class`, loginid from person where loginid = ? and password = ?',
                    [sntzedLoginid, sntzedPassword], (error, result) => {
                        // 가이드 이미지 세션 저장 방식 [cite: 1160-1163]
                        req.session.is_logined = true;
                        req.session.loginid = result[0].loginid;
                        req.session.name = result[0].name;
                        req.session.cls = result[0].class;
                        req.session.save(() => { res.redirect('/') });
                    });
            } else {
                req.session.is_logined = false;
                req.session.name = 'Guest';
                req.session.cls = 'NON';
                req.session.save(() => { res.redirect('/') });
            }
        });
};

// 로그아웃 처리 로직 [cite: 1173]
const logout_process = (req, res) => {
    req.session.destroy((err) => {
        res.redirect('/');
    });
};

module.exports = {
    getUserFromSession,
    login,
    authIsOwner,
    requireLogin,
    requireAdmin,
    login_process,
    logout_process
};