const db = require('./db');
const sanitizeHtml = require('sanitize-html');

// 세션에서 사용자 정보를 가져오는 내부 함수
function authIsOwner(req, res) {
    var name = 'Guest';
    var login = false;
    var cls = 'NON';
    
    if (req.session.is_logined) {
        name = req.session.name;
        login = true;
        cls = req.session.cls;
    }
    return { name, login, cls };
}

module.exports = {
    // 메인 홈 화면 로직 
    home: (req, res) => {
        // 사용자 인증 정보 확인 
        var { login, name, cls } = authIsOwner(req, res);
        
        // 메인에 보여줄 상품 목록 쿼리
        var sql2 = `SELECT * FROM product;`;
        
        db.query(sql2, (error, results) => {
            if (error) {
                console.error("상품 로딩 중 오류 발생:", error);
                return res.status(500).send("데이터베이스 조회 중 오류가 발생했습니다.");
            }

            // mainFrame.ejs로 전달할 데이터 구성
            var context = {
                who: name,     
                login: login,  
                cls: cls,       
                body: 'dashboard.ejs',
                products: results
            };

            // 화면 렌더링 실행
            res.render('mainFrame', context, (err, html) => {
                if (err) {
                    console.error("렌더링 오류:", err);
                    return res.status(500).send("페이지를 표시할 수 없습니다.");
                }
                res.end(html);
            });
        });
    }
};