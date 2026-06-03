# ✅ GCShop 프로젝트 Week 12 체크리스트

---

## 📦 DB 테이블 생성

### purchase 테이블
- [ ] `purchase_id` INT NOT NULL AUTO_INCREMENT (PK)
- [ ] `loginid` VARCHAR(10) NOT NULL (FK → person)
- [ ] `prod_id` INT NOT NULL (FK → product)
- [ ] `date` VARCHAR(30) NOT NULL
- [ ] `price` INT
- [ ] `point` INT
- [ ] `qty` INT
- [ ] `total` INT
- [ ] `payYN` VARCHAR(1) NOT NULL DEFAULT 'N'
- [ ] `cancel` VARCHAR(1) NOT NULL DEFAULT 'N'

### cart 테이블
- [ ] `cart_id` INT NOT NULL AUTO_INCREMENT (PK)
- [ ] `loginid` VARCHAR(10) NOT NULL (FK → person)
- [ ] `prod_id` INT NOT NULL (FK → product)
- [ ] `date` VARCHAR(30) NOT NULL

---

## 🔗 라우터 / MVC 구조

| URL | 라우터 파일 | 컨트롤러 함수 | 템플릿 | DB |
|-----|------------|--------------|--------|----|
| `/` | rootRouter.js | root.home | product.ejs | product |
| `/category/:categ` | rootRouter.js | root.categoryview | product.ejs | product |
| `/search` | rootRouter.js | root.search | product.ejs | product |
| `/detail/:prodId` | rootRouter.js | root.detail | productDetail.ejs | product |
| `/purchase/detail/:prodId` | purchaseRouter.js | purchase.purchasedetail | purchaseDetail.ejs | product |
| `/purchase/` | purchaseRouter.js | purchase.purchase | purchase.ejs | purchase |
| `/purchase/cart` | purchaseRouter.js | purchase.cart | cart.ejs | cart |
| `/cartview` | (관리자) | - | cartView.ejs | cart |
| `/cartupdate/:id` | (관리자) | - | cartU.ejs | cart |
| `/purchaseview` | (관리자) | - | purchaseView.ejs | purchase |
| `/purchaseupdate/:id` | (관리자) | - | purchaseU.ejs | purchase |

---

## 7. 메인 & 카테고리 기능

- [ ] `/` 접속 시 전체 상품 목록 표시 (`product.ejs`)
- [ ] 카테고리 클릭 시 `/category/:categ` 로 이동
- [ ] 카테고리 목록은 `code` 테이블에서 가져옴
- [ ] 해당 카테고리 상품만 필터링되어 표시

---

## 8. 검색 기능

- [ ] `/search` POST 라우트 구현
- [ ] `name`, `brand`, `supplier` 컬럼에 대해 LIKE 검색
  ```sql
  SELECT * FROM product
  WHERE name LIKE '%keyword%'
     OR brand LIKE '%keyword%'
     OR supplier LIKE '%keyword%'
  ```
- [ ] 검색 결과 `product.ejs`로 렌더링
- [ ] 로그인 여부와 무관하게 검색 가능

---

## 9. 구매 / 장바구니 기능 (고객 전용)

### 상품 목록 화면 (`product.ejs`)
- [ ] 고객 로그인 시 이미지 클릭 → `/detail/:prodId` 이동
- [ ] 고객 로그인 시 사이드바에 `Purchase List`, `Cart` 메뉴 표시

### 상품 상세 화면 (`productDetail.ejs`)
- [ ] `/detail/:prodId` 라우트 구현 (`root.detail`)
- [ ] 상품명, 가격, 브랜드, 공급업체 표시
- [ ] 고객 로그인 시 `구매`, `장바구니` 버튼 표시
- [ ] 비로그인 / 관리자 / 경영자 로그인 시 버튼 **없음**

### 구매 상세 화면 (`purchaseDetail.ejs`)
- [ ] `구매` 버튼 클릭 → `/purchase/detail/:prodId` 이동
- [ ] 상품명, 가격, 브랜드 표시
- [ ] 수량 입력 필드 표시
- [ ] `결재` 버튼 → purchase 테이블에 저장 → purchase List 화면으로 이동
- [ ] `장바구니` 버튼 → cart 테이블에 저장

### 구매 목록 화면 (`purchase.ejs`)
- [ ] `/purchase/` 라우트 구현 (`purchase.purchase`)
- [ ] 해당 고객의 구매 목록 표시 (상품, 상품명, 단가, 구매량, 총금액, 구매일, 취소여부)
- [ ] `cancel = 'N'` → `구매취소` 링크 표시
- [ ] `cancel = 'Y'` → `취소된 상품` 텍스트 표시
- [ ] `구매취소` 클릭 시 cancel 값 `Y`로 업데이트
- [ ] 좌측 `Purchase List` 메뉴 클릭 시 동일 화면

### 장바구니 화면 (`cart.ejs`)
- [ ] `/purchase/cart` 라우트 구현 (`purchase.cart`)
- [ ] `장바구니` 버튼 클릭 시 cart 테이블에 저장 후 cart 화면으로 이동
- [ ] 이미 cart에 있는 상품 추가 시 `장바구니에 이미 있는 제품입니다` alert 후 cart 화면으로 이동
- [ ] 구매선택 체크박스, 상품 이미지, 상품명, 단가, 담은날, 수량 표시
- [ ] 체크 없이 `결재` 클릭 → `구매할 상품을 선택해 주세요` alert
- [ ] 체크 없이 `삭제` 클릭 → `삭제할 상품을 선택해 주세요` alert
- [ ] 체크 후 `삭제` 클릭 → `정말로 삭제하시겠습니까?` 확인창 → 삭제 후 cart 화면으로
- [ ] 체크 후 `결재` 클릭 → cart에서 삭제 + purchase 테이블에 저장 → purchase List 화면으로 이동
- [ ] `상품 목록 돌아가기` 클릭 → `/` 이동

---

## 10. 관리자 기능 (DB Admin)

### cart RUD
- [ ] `/cartview` : cart 전체 목록 조회 (`cartView.ejs`)
  - loginid, 고객명, 상품id, 상품명, 일자, 수정/삭제 버튼
- [ ] `/cartupdate/:id` : cart 수정 화면 (`cartU.ejs`)
  - 고객 드롭다운, 상품 드롭다운, 날짜 표시
  - `수정` 버튼, `카트 목록 돌아가기` 버튼
- [ ] cart 삭제 기능 (cartView에서 삭제 버튼)
- [ ] cart Create 기능 **없음** (관리자는 update만 가능)

### purchase RUD
- [ ] `/purchaseview` : purchase 전체 목록 조회 (`purchaseView.ejs`)
  - 고객ID, 고객명, 상품ID, 상품명, 구매일, 가격, 포인트, 구매량, 총가격, 지불여부, 취소여부, 환불여부, 수정/삭제
- [ ] `/purchaseupdate/:id` : purchase 수정 화면 (`purchaseU.ejs`)
  - 고객 드롭다운, 상품 드롭다운
  - 날짜, 가격, 포인트, 수량, 총액, 지불여부(Y/N), 취소여부(Y/N)
  - `수정` 버튼, `구매 목록 돌아가기` 버튼
- [ ] purchase 삭제 기능 (purchaseView에서 삭제 버튼)
- [ ] purchase Create 기능 **없음** (관리자는 update만 가능)

---

## 👤 권한별 체크리스트

### [Guest]
- [ ] 사이드바 메뉴: Dashboard, Category, Board, Setting(회원가입, 아이디/비번 찾기)
- [ ] 회원가입 페이지 `/auth/register` 정상 동작
- [ ] 상품 조회만 가능 (구매/장바구니 버튼 없음)
- [ ] 게시판 읽기만 가능

### [고객 (customer)]
- [ ] 사이드바 메뉴: Dashboard, Category, Board, **Purchase List**, **Cart**, Setting
- [ ] 상품 이미지 클릭 → 상품 상세 화면 (구매/장바구니 버튼 있음)
- [ ] 구매, 결제, 장바구니 기능 정상 동작
- [ ] 본인이 쓴 게시글만 수정/삭제 가능
- [ ] 다른 사람 글은 읽기만 가능

### [관리자 (admin)]
- [ ] 사이드바 메뉴: Dashboard, Category, Board, **DB Admin**(Table Manage, cart RUD, code CRUD, product CRUD, purchase RUD, person CRUD, board type CRUD), Setting
- [ ] DB Admin 모든 CRUD/RUD 정상 동작
- [ ] 상품 목록에서 수정/삭제 버튼 표시
- [ ] 상품 상세 화면에서 구매/장바구니 버튼 **없음**
- [ ] 테이블에 데이터 없을 때 `자료가 없으니 추가하세요` 메시지 표시
- [ ] Create / Update 화면에 `목록으로 돌아가기` 버튼 있음
- [ ] 모든 게시글 읽기/쓰기/수정/삭제 가능

---

## 📝 기타 공통 체크

- [ ] `main.js`에 `/purchase` 라우터 등록
- [ ] `purchaseRouter.js` 파일 생성 및 라우트 구현
- [ ] `purchaseControl.js` (또는 해당 컨트롤러) 로직 구현
- [ ] EJS 템플릿 생성: `productDetail.ejs`, `purchaseDetail.ejs`, `purchase.ejs`, `cart.ejs`
- [ ] 관리자용 EJS 템플릿 생성: `cartView.ejs`, `cartU.ejs`, `purchaseView.ejs`, `purchaseU.ejs`
- [ ] 모든 render 시 `login` 변수 전달 (ReferenceError 방지)
