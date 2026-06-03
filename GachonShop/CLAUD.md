# GachonShop 프로젝트 문서

## 프로젝트 개요

가천대학교 웹DB 프로그래밍 과제. Node.js / Express 기반 쇼핑몰 관리 시스템으로, 역할별 사이드바 메뉴, 상품·코드·사용자·게시판 CRUD, 세션 인증을 구현한다.

- **서버 주소**: `http://localhost:3000`
- **진입점**: `main.js`
- **DB**: MySQL — `webdb2026` (host: localhost, user: root, password: root)

---

## 기술 스택

| 분류 | 기술 |
|------|------|
| 런타임 | Node.js |
| 웹 프레임워크 | Express 4.18.2 |
| 템플릿 엔진 | EJS 3.1.9 |
| DB 드라이버 | mysql2 3.6.0 (`multipleStatements: true`) |
| 세션 | express-session + express-mysql-session (MySQL 세션 스토어) |
| 파일 업로드 | multer 1.4.5 (상품 이미지 → `public/images/`) |
| XSS 방어 | sanitize-html 2.17.3 (로그인 입력값 처리) |
| CSS | Bootstrap 5.3.0, Boxicons 2.1.4 |
| JS | jQuery 3.7.1 (사이드바 토글·서브메뉴) |

---

## 아키텍처

```
GachonShop/
├── main.js                  # 앱 진입점 — 미들웨어·라우터 등록
├── lib/
│   ├── db.js                # MySQL 커넥션 (싱글톤)
│   ├── auth.js              # 인증 함수 모음
│   ├── menuGenerator.js     # 역할별 사이드바 메뉴 데이터
│   └── root.js              # 대시보드 렌더링 로직 (rootRouter에서 미사용)
├── routes/
│   ├── authRouter.js        # /auth — 로그인·로그아웃·회원가입
│   ├── codeRouter.js        # /code — 카테고리 코드 CRUD (관리자)
│   ├── productRouter.js     # /product — 상품 CRUD + 카테고리 필터
│   ├── personRouter.js      # /person — 사용자 CRUD (관리자)
│   ├── boardRouter.js       # /board — 게시판 타입 + 게시글 CRUD
│   └── rootRouter.js        # / — 대시보드
├── views/
│   ├── mainFrame.ejs        # 공통 레이아웃 (사이드바 + home-section)
│   ├── dashboard.ejs        # 메인 화면 상품 카드
│   ├── login.ejs            # 로그인 / 회원가입 폼 (mode 분기)
│   ├── code.ejs / codeCU.ejs
│   ├── product.ejs / productCU.ejs
│   ├── person.ejs / personCU.ejs
│   ├── board.ejs / boardCRU.ejs
│   └── boardtype.ejs / boardtypeCU.ejs
└── public/
    ├── css/style.css        # 사이드바·레이아웃 스타일
    ├── js/script.js         # 사이드바 토글·서브메뉴 화살표
    └── images/              # 업로드된 상품 이미지
```

### 요청 흐름

```
요청
 └─ main.js 미들웨어 (res.locals 주입: user·menus·boardtypes·codes)
     └─ 라우터 핸들러
         └─ res.render('mainFrame', { body: 'xxx.ejs', ...데이터 })
             └─ mainFrame.ejs → <%- include(body) %>
```

---

## DB 스키마

```sql
-- 사용자
person (loginid VARCHAR(10) PK, password, name, customer, mf, address, tel, birth, `class`)

-- 카테고리 코드
code (main_id, sub_id, start, end, main_name, sub_name)

-- 상품
product (prod_id AUTO_INCREMENT PK, main_id, sub_id, name, price, stock, brand, supplier, image)

-- 게시판 타입
boardtype (type_id AUTO_INCREMENT PK, title, description, write_YN, re_YN, numPerPage)

-- 게시글
board (board_id AUTO_INCREMENT PK, type_id FK→boardtype, p_id DEFAULT 0,
       loginid VARCHAR(10), password, title, date, content TEXT)

-- 세션 (express-mysql-session 자동 생성)
sessions
```

> `class`는 MySQL 예약어이므로 쿼리에서 항상 백틱으로 감싼다: `` `class` ``

---

## 역할(Role) 체계

| DB `class` 값 | menuGenerator 키 | 접근 가능 메뉴 |
|---|---|---|
| `MNG` | `admin` | Dashboard, Category, Board, DB Admin (코드·상품·사용자·게시판 관리) |
| `CEO` | `ceo` | Dashboard, Category, Board, Purchase List, Cart, Analytic, Setting |
| `CST` | `customer` | Dashboard, Category, Board, Purchase List, Cart, Setting |
| `NON` / 비로그인 | `guest` | Dashboard, Category, Board, Setting(회원가입) |

### res.locals 주입 변수 (모든 요청 공통)

| 변수 | 타입 | 설명 |
|---|---|---|
| `userName` | string | 로그인한 사용자 이름 (비로그인: `'Guest'`) |
| `loginid` | string | 로그인 ID (비로그인: `''`) |
| `isLoggedIn` | boolean | 로그인 여부 |
| `cls` | string | DB class 값 (`'MNG'`/`'CEO'`/`'CST'`/`'NON'`) |
| `userRole` | string | menuGenerator 키 |
| `menus` | array | 역할별 메뉴 배열 |
| `boardtypes` | array | 전체 boardtype 목록 (사이드바 Board 메뉴용) |
| `codes` | array | 전체 code 목록 (사이드바 Category 메뉴용) |

---

## 라우터 구조

### authRouter (`/auth`)
| 메서드 | 경로 | 설명 |
|---|---|---|
| GET | `/login` | 로그인 폼 |
| POST | `/login_process` | 로그인 처리 → `/` 리다이렉트 |
| GET | `/logout_process` | 로그아웃 → 세션 파기 |
| GET | `/signup` | 회원가입 폼 (`mode='signup'`, CLASS 드롭다운 없음, CST 고정) |

### codeRouter (`/code`) — requireLogin + requireAdmin
| GET `/` | GET `/add` | GET `/edit?main&sub&start&end` |
| POST `/add` | POST `/edit` | POST `/delete` |

### productRouter (`/product`)
| 메서드 | 경로 | 인증 |
|---|---|---|
| GET | `/category/:mainId/:subId` | 공개 |
| GET | `/` | 관리자 |
| GET/POST | `/add`, `/edit/:id`, `/delete/:id` | 관리자 |

### personRouter (`/person`) — 인증 없음 (라우터 레벨 미적용)
`/view`, `/create`, `/update/:loginid`, `/create_process`, `/update_process`, `/delete/:loginid`

### boardRouter (`/board`)
| 경로 | 인증 |
|---|---|
| `/type/*` | requireLogin + requireAdmin |
| `/view/:typeId/:pNum` | 공개 |
| `/detail/:boardId/:pNum` | 공개 |
| `/create/:typeId`, `/create_process` | requireLogin |
| `/update/*`, `/delete/*` | requireLogin |

---

## 뷰 파일 규칙

- **목록 페이지**: `entity.ejs` (예: `code.ejs`, `product.ejs`)
- **생성·수정 폼**: `entityCU.ejs` (예: `codeCU.ejs`, `personCU.ejs`)
- **게시판처럼 C/R/U 공용**: `boardCRU.ejs` (`cu` 변수로 분기)
- 모든 뷰는 독립 HTML이 아닌 **부분 템플릿**으로, `mainFrame.ejs`의 `<%- include(body) %>`에 삽입된다.
- `body` 변수에 확장자(`.ejs`)를 포함해도 되고 생략해도 된다.

### mainFrame.ejs 특수 메뉴 처리

```
Category 메뉴 → res.locals.codes로 동적 렌더링 (대분류명 : 소분류명)
Board 메뉴    → res.locals.boardtypes로 동적 렌더링
DB Admin 메뉴 → cls !== 'MNG'이면 forEach에서 skip (return)
```

---

## 코드 규칙

### 라우트 네이밍
- 목록 조회: `GET /entity` 또는 `GET /entity/view`
- 추가 폼: `GET /entity/add` 또는 `GET /entity/create`
- 처리: `POST /entity/add` 또는 `POST /entity/create_process`
- 수정 폼: `GET /entity/edit/:id` 또는 `GET /entity/update/:id`
- 처리: `POST /entity/edit/:id` 또는 `POST /entity/update_process`
- 삭제: `GET /entity/delete/:id` 또는 `POST /entity/delete/:id`

### 인증 미들웨어 적용 방식
- 라우터 레벨(`router.use(...)`) 대신 **라우트별 인라인** 적용
  ```js
  router.get('/add', requireLogin, requireAdmin, (req, res) => { ... });
  ```
- 공개 라우트는 미들웨어 없이 선언

### DB 쿼리
- `?` 플레이스홀더 사용 (SQL 인젝션 방지)
- 예약어 컬럼명에 백틱: `` `class` ``
- 멀티 쿼리는 `multipleStatements: true` 활용:
  ```js
  db.query('SELECT * FROM boardtype; SELECT * FROM code;', (err, results) => {
    // results[0] = boardtype 결과, results[1] = code 결과
  });
  ```

### personCU.ejs mode 값
| mode | 경로 | CLASS 드롭다운 |
|---|---|---|
| `'create'` | `/person/create` (관리자) | 노출 (MNG/CST/GUEST 선택 가능) |
| `'signup'` | `/auth/signup` (일반) | 숨김, hidden CST 고정 |
| `'update'` | `/person/update/:loginid` | 노출 (현재 값 pre-fill) |

---

## 주의 사항

1. **세션 스토어 분리**: `main.js`의 `mysql.createPool()`은 세션 전용이며, 일반 쿼리는 `lib/db.js`의 `createConnection()`을 사용한다.
2. **`multipleStatements: true`**: `lib/db.js`에만 적용됨. 멀티 쿼리 결과는 `results[0]`, `results[1]`로 접근.
3. **이미지 경로**: 업로드 저장 → `public/images/`, 브라우저 접근 → `/images/파일명`
4. **`class` 예약어**: SELECT/INSERT/UPDATE 모두 `` `class` `` 백틱 필수.
5. **`res.locals` 우선**: 모든 뷰 변수는 미들웨어가 `res.locals`에 주입하므로, 라우터에서 명시적으로 전달하지 않아도 `userName`, `cls`, `menus` 등을 템플릿에서 바로 사용 가능.
6. **`personRouter.js` 인증 미적용**: 현재 라우터 레벨 인증이 없으므로 관리자 여부는 뷰 레벨(`cls === 'MNG'`)로만 제한됨.
