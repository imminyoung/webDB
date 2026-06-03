const express = require('express');
const router = express.Router();
const db = require('../lib/db');
const auth = require('../lib/auth');

// 관리자 권한 체크 (가이드에 따라 authIsOwner 등을 활용하거나 미들웨어 유지)
// router.use(requireLogin, requireAdmin); 

//  GET /person/view - 사용자 목록 조회 
router.get('/view', (req, res) => {
    const authInfo = auth.authIsOwner(req, res); // 세션 정보 가져오기 
    
    db.query('SELECT * FROM person ORDER BY `class`, loginid', (err, rows) => {
        if (err) return res.status(500).send('DB 오류');
        
        res.render('mainFrame', {
            who: authInfo.name, 
            login: authInfo.login, 
            cls: authInfo.cls, 
            body: 'person.ejs',
            persons: rows
        });
    });
});

// GET /person/create - 추가 폼 
router.get('/create', (req, res) => {
    const authInfo = auth.authIsOwner(req, res);
    res.render('mainFrame', {
        who: authInfo.name,
        login: authInfo.login,
        cls: authInfo.cls,
        body: 'personCU.ejs', 
        formPerson: null,
        mode: 'create' // 등록/수정 구분용
    });
});

// GET /person/update/:loginid - 수정 폼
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

// POST /person/create_process - 사용자 추가 처리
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

// POST /person/update_process - 사용자 수정 처리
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

// GET /person/delete/:loginid - 삭제 처리 
router.get('/delete/:loginid', (req, res) => {
    db.query('DELETE FROM person WHERE loginid=?', [req.params.loginid], (err) => {
        if (err) return res.status(500).send('DB 오류');
        res.redirect('/person/view');
    });
});

module.exports = router;