const express = require('express');
const router = express.Router();
const db = require('../lib/db');
const auth = require('../lib/auth'); // 가이드에 따른 auth 모듈 호출 [cite: 333, 1077]

// 1. 관리자 권한 체크 (가이드에 따라 authIsOwner 등을 활용하거나 미들웨어 유지)
// router.use(requireLogin, requireAdmin); 

// 2. GET /person/view - 사용자 목록 조회 
router.get('/view', (req, res) => {
    const authInfo = auth.authIsOwner(req, res); // 세션 정보 가져오기 
    
    db.query('SELECT * FROM person ORDER BY `class`, loginid', (err, rows) => {
        if (err) return res.status(500).send('DB 오류');
        
        res.render('mainFrame', {
            who: authInfo.name, // mainFrame.ejs에서 필요한 변수 [cite: 1142, 1202]
            login: authInfo.login, // 로그인 여부 [cite: 1143, 1203]
            cls: authInfo.cls, // 사용자 권한 [cite: 1145, 1205]
            body: 'person.ejs', // 확장자 포함 필수 
            persons: rows
        });
    });
});

// 3. GET /person/create - 추가 폼 [cite: 363, 427]
router.get('/create', (req, res) => {
    const authInfo = auth.authIsOwner(req, res);
    res.render('mainFrame', {
        who: authInfo.name,
        login: authInfo.login,
        cls: authInfo.cls,
        body: 'personCU.ejs', // 확장자 포함 [cite: 467]
        formPerson: null,
        mode: 'create' // 등록/수정 구분용
    });
});

// 4. GET /person/update/:loginid - 수정 폼 [cite: 363, 469]
router.get('/update/:loginid', (req, res) => {
    const authInfo = auth.authIsOwner(req, res);
    db.query('SELECT * FROM person WHERE loginid=?', [req.params.loginid], (err, rows) => {
        if (err || rows.length === 0) return res.redirect('/person/view');
        
        res.render('mainFrame', {
            who: authInfo.name,
            login: authInfo.login,
            cls: authInfo.cls,
            body: 'personCU.ejs',
            formPerson: rows[0],
            mode: 'update'
        });
    });
});

// 5. POST /person/create_process - 사용자 추가 처리
router.post('/create_process', (req, res) => {
    const { loginid, password, name, customer, mf, address, tel, birth, pclass } = req.body;
    db.query(
        'INSERT INTO person (loginid, password, name, customer, mf, address, tel, birth, `class`) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [loginid, password, name, customer || '', mf || 'M', address || '', tel || '', birth || '', pclass || 'CST'],
        (err) => {
            if (err) return res.status(500).send('DB 오류');
            res.redirect('/auth/login');
        }
    );
});

// 6. POST /person/update_process - 사용자 수정 처리
router.post('/update_process', (req, res) => {
    const { loginid, password, name, customer, mf, address, tel, birth, pclass } = req.body;
    db.query(
        'UPDATE person SET password=?, name=?, customer=?, mf=?, address=?, tel=?, birth=?, `class`=? WHERE loginid=?',
        [password, name, customer || '', mf || 'M', address || '', tel || '', birth || '', pclass || 'CST', loginid],
        (err) => {
            if (err) return res.status(500).send('DB 오류');
            res.redirect('/person/view');
        }
    );
});

// 7. GET /person/delete/:loginid - 삭제 처리 
router.get('/delete/:loginid', (req, res) => {
    db.query('DELETE FROM person WHERE loginid=?', [req.params.loginid], (err) => {
        if (err) return res.status(500).send('DB 오류');
        res.redirect('/person/view');
    });
});

module.exports = router;