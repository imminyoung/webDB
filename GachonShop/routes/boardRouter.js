const express = require('express');
const router = express.Router();
const db = require('../lib/db');
const sanitizeHtml = require('sanitize-html');
const { requireLogin, requireAdmin } = require('../lib/auth');

// boardtype 관리 (관리자 전용)

router.get('/type/view', requireLogin, requireAdmin, (req, res) => {
  db.query('SELECT * FROM boardtype', (err, rows) => {
    if (err) return res.status(500).send('DB 오류');
    res.render('mainFrame', { body: 'boardtype', boardtypeList: rows });
  });
});

router.get('/type/create', requireLogin, requireAdmin, (req, res) => {
  res.render('mainFrame', { body: 'boardtypeCU', cu: 'C', boardtype: [{}] });
});

router.post('/type/create_process', requireLogin, requireAdmin, (req, res) => {
  const { title, description, write_YN, re_YN, numPerPage } = req.body;
  db.query(
    'INSERT INTO boardtype (title, description, write_YN, re_YN, numPerPage) VALUES (?, ?, ?, ?, ?)',
    [title, description || '', write_YN || 'N', re_YN || 'N', numPerPage || 10],
    (err) => {
      if (err) return res.status(500).send('DB 오류: ' + err.message);
      res.redirect('/board/type/view');
    }
  );
});

router.get('/type/update/:typeId', requireLogin, requireAdmin, (req, res) => {
  db.query('SELECT * FROM boardtype WHERE type_id=?', [req.params.typeId], (err, rows) => {
    if (err || rows.length === 0) return res.redirect('/board/type/view');
    res.render('mainFrame', { body: 'boardtypeCU', cu: 'U', boardtype: rows });
  });
});

router.post('/type/update_process', requireLogin, requireAdmin, (req, res) => {
  const { type_id, title, description, write_YN, re_YN, numPerPage } = req.body;
  db.query(
    'UPDATE boardtype SET title=?, description=?, write_YN=?, re_YN=?, numPerPage=? WHERE type_id=?',
    [title, description || '', write_YN || 'N', re_YN || 'N', numPerPage || 10, type_id],
    (err) => {
      if (err) return res.status(500).send('DB 오류: ' + err.message);
      res.redirect('/board/type/view');
    }
  );
});

router.get('/type/delete/:typeId', requireLogin, requireAdmin, (req, res) => {
  db.query('DELETE FROM boardtype WHERE type_id=?', [req.params.typeId], (err) => {
    if (err) return res.status(500).send('DB 오류 (해당 게시판에 글이 있으면 삭제 불가): ' + err.message);
    res.redirect('/board/type/view');
  });
});

// 게시글 목록 

router.get('/view/:typeId/:pNum', (req, res) => {
  const typeId = parseInt(req.params.typeId) || 0;
  const pNum   = parseInt(req.params.pNum)   || 1;

  const sql = `SELECT * FROM boardtype WHERE type_id=${typeId};` +
              `SELECT count(*) as total FROM board WHERE type_id=${typeId};`;

  db.query(sql, (err, results) => {
    if (err || !results[0] || results[0].length === 0) return res.status(500).send('DB 오류');

    const numPerPage  = results[0][0].numPerPage || 10;
    const total       = results[1][0].total;
    const totalPages  = Math.max(1, Math.ceil(total / numPerPage));
    const offs        = (pNum - 1) * numPerPage;

    db.query(
      `SELECT b.board_id, b.title, b.date, b.p_id, p.name
       FROM board b INNER JOIN person p ON b.loginid = p.loginid
       WHERE b.type_id = ?
       ORDER BY b.p_id DESC, b.board_id ASC LIMIT ? OFFSET ?`,
      [typeId, numPerPage, offs],
      (err2, boards) => {
        if (err2) return res.status(500).send('DB 오류');
        res.render('mainFrame', {
          body: 'board',
          boards,
          btname: results[0],
          totalPages,
          pNum,
          typeId
        });
      }
    );
  });
});

// 게시글 작성

router.get('/create/:typeId', requireLogin, (req, res) => {
  const typeId = req.params.typeId;
  db.query('SELECT * FROM boardtype WHERE type_id=?', [typeId], (err, rows) => {
    if (err || rows.length === 0) return res.redirect('/');
    res.render('mainFrame', {
      body: 'boardCRU', cu: 'C',
      typeId, board: [{}], btname: rows, pNum: 1
    });
  });
});

router.post('/create_process', requireLogin, (req, res) => {
  const { type_id, loginid, password, title, content } = req.body;
  const date = new Date().toISOString().slice(0, 10);
  db.query(
    'INSERT INTO board (type_id, loginid, password, title, date, content) VALUES (?, ?, ?, ?, ?, ?)',
    [type_id, loginid, password || '', title, date, content || ''],
    (err) => {
      if (err) return res.status(500).send('DB 오류: ' + err.message);
      res.redirect(`/board/view/${type_id}/1`);
    }
  );
});

// 게시글 상세 (Feature 13: :typeId/:re_YN 포함)

router.get('/detail/:boardId/:typeId/:re_YN', (req, res) => {
  const { boardId, typeId, re_YN } = req.params;
  db.query(
    `SELECT b.*, p.name FROM board b INNER JOIN person p ON b.loginid = p.loginid WHERE b.board_id=?`,
    [boardId],
    (err, rows) => {
      if (err || rows.length === 0) return res.redirect('/');
      db.query('SELECT * FROM boardtype WHERE type_id=?', [typeId], (err2, bt) => {
        if (err2) return res.status(500).send('DB 오류');
        res.render('mainFrame', {
          body: 'boardDetail',
          board: rows[0], btname: bt, typeId, re_YN
        });
      });
    }
  );
});

// 답변 작성 폼

router.get('/answer/:boardId/:typeId', requireLogin, requireAdmin, (req, res) => {
  const { boardId, typeId } = req.params;
  db.query('SELECT * FROM board WHERE board_id=?', [boardId], (err, rows) => {
    if (err || rows.length === 0) return res.redirect('/');
    db.query('SELECT * FROM boardtype WHERE type_id=?', [typeId], (err2, bt) => {
      if (err2) return res.status(500).send('DB 오류');
      res.render('mainFrame', {
        body: 'boardAnswer',
        original: rows[0], btname: bt, typeId
      });
    });
  });
});

// 답변 저장

router.post('/answer_process', requireLogin, requireAdmin, (req, res) => {
  const { board_id, type_id, re_content, original_title } = req.body;
  const date = new Date().toISOString().slice(0, 10);
  db.query(
    'INSERT INTO board (type_id, loginid, title, date, content, p_id) VALUES (?, ?, ?, ?, ?, ?)',
    [type_id, req.session.loginid, `[답변] : ${original_title}`, date, re_content || '', board_id],
    (err) => {
      if (err) return res.status(500).send('DB 오류: ' + err.message);
      res.redirect(`/board/view/${type_id}/1`);
    }
  );
});

// 게시글 수정 ────────────────────────────────────────────────

router.get('/update/:boardId/:typeId/:pNum', requireLogin, (req, res) => {
  const { boardId, typeId, pNum } = req.params;
  db.query('SELECT * FROM board WHERE board_id=?', [boardId], (err, rows) => {
    if (err || rows.length === 0) return res.redirect('/');
    db.query('SELECT * FROM boardtype WHERE type_id=?', [typeId], (err2, bt) => {
      if (err2) return res.status(500).send('DB 오류');
      res.render('mainFrame', {
        body: 'boardCRU', cu: 'U',
        board: rows, btname: bt, pNum, typeId
      });
    });
  });
});

router.post('/update_process', requireLogin, (req, res) => {
  const { board_id, type_id, pNum, title, content, password, input_pw } = req.body;
  const cls = req.session.cls;

  db.query('SELECT * FROM board WHERE board_id=?', [board_id], (err, rows) => {
    if (err || rows.length === 0) return res.status(500).send('DB 오류');

    if (cls === 'CST' && rows[0].password !== input_pw) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(`<script>alert("비밀번호가 일치하지 않습니다.");
        setTimeout(function(){location.href='/board/update/${board_id}/${type_id}/${pNum}';},1000);
      </script>`);
    }

    db.query(
      'UPDATE board SET title=?, content=?, password=? WHERE board_id=?',
      [title, content || '', password || rows[0].password, board_id],
      (err2) => {
        if (err2) return res.status(500).send('DB 오류: ' + err2.message);
        res.redirect(`/board/view/${type_id}/${pNum}`);
      }
    );
  });
});

// 게시글 삭제 

router.get('/delete/:boardId/:typeId/:pNum', requireLogin, (req, res) => {
  const { boardId, typeId, pNum } = req.params;
  db.query('DELETE FROM board WHERE board_id=?', [boardId], (err) => {
    if (err) return res.status(500).send('DB 오류: ' + err.message);
    res.redirect(`/board/view/${typeId}/${pNum}`);
  });
});

module.exports = router;
