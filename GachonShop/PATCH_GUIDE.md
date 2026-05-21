# 회원 정보 수정(UPDATE) 패치 적용 가이드

## ✅ 변경 사항 요약

### personRouter.js
- ✅ 이미 완성됨 (수정 없음)
- `GET /person/update/:loginid` - 수정 폼 표시 (이미 구현)
- `POST /person/update_process` - 데이터 업데이트 (이미 구현)

### personCU.ejs
- ✅ 제목 변경: 이미지와 동일하게 "관리자 기능: 회원 정보 수정/생성"
- ✅ "고객(customer)" 필드 추가 (이미지 요구사항 ②)
- ✅ "진화번호" 라벨 변경 (기존 "전화번호")
- ✅ CLASS 드롭다운 추가 (이미지 요구사항 ⑥)
- ✅ [수정] 버튼 조건부 텍스트
- ✅ [고객 목록 돌아가기] 버튼 추가

---

## 📋 체크리스트

### 파일 교체
- [ ] `personRouter.js` → `/routes/person.js` 또는 `/routers/person.js`에 교체
- [ ] `personCU.ejs` → `/views/personCU.ejs`에 교체

### 코드 동작 확인
- [ ] 서버 시작: `npm start` 또는 `node app.js`
- [ ] `/person/view` 접속 (회원 목록 확인)
- [ ] [추가] 버튼 클릭 → `/person/create` 확인
- [ ] 회원 정보에서 [수정] 버튼 클릭 → `/person/update/:loginid` 확인
- [ ] 기존 데이터 폼에 미리 채워져있는지 확인
- [ ] [수정] 버튼 클릭 → `/person/view`로 돌아가고 변경사항 반영 확인
- [ ] [고객 목록 돌아가기] 버튼 → `/person/view`로 이동 확인

### 데이터베이스 확인
- [ ] person 테이블에 `customer` 컬럼 존재 (없으면 추가)
```sql
ALTER TABLE person ADD COLUMN customer VARCHAR(100);
```

---

## 🔄 로직 흐름

### CREATE (회원 추가)
```
GET /person/create 
  ↓ 
personCU.ejs 렌더링 (mode='create')
  ↓
[입력] 버튼 클릭
  ↓
POST /person/create_process
  ↓
INSERT 쿼리 실행
  ↓
/auth/login 리다이렉트
```

### UPDATE (회원 수정)
```
GET /person/update/:loginid
  ↓
DB에서 데이터 조회
  ↓
personCU.ejs 렌더링 (mode='update', formPerson=데이터)
  ↓
기존 데이터가 폼에 미리 채워짐
  ↓
[수정] 버튼 클릭
  ↓
POST /person/update_process
  ↓
UPDATE 쿼리 실행
  ↓
/person/view 리다이렉트 (수정된 데이터 표시)
```

---

## 📦 필요 패키지

- `express` (이미 설치됨)
- `ejs` (이미 설치됨)
- `mysql` 또는 `mysql2` (이미 설치됨)

**설치된 패키지 확인:**
```bash
npm list express ejs mysql
```

---

## 🎯 이미지별 요구사항 매핑

### Image 1: CREATE 페이지
- ① URL: `/person/create` ✅
- ② 폼 필드: ID, PW, 이름, 성별, 주소, 진화번호, 생일, CLASS ✅
- ③ [입력] 버튼 ✅
- ④ [고객 목록 돌아가기] 버튼 ✅
- ⑤ CLASS 드롭다운 ✅
- ⑥ CLASS 선택 시 화면 변경 (프론트 드롭다운 기능) ✅

### Image 2: UPDATE 페이지
- ① URL: `/person/update/:id` → `/person/update/:loginid` ✅
- ② 기존 데이터 미리 채워짐 ✅
- ③ [수정] 버튼 ✅
- ④ [고객 목록 돌아가기] 버튼 ✅

---

## ⚠️ 주의사항

1. **hidden field (loginid)**
   - UPDATE 시에만 숨겨진 input으로 loginid 전달
   - CREATE 시에는 사용자가 입력

2. **formPerson 변수**
   - UPDATE: DB에서 조회한 데이터
   - CREATE: null (EJS에서 조건부로 처리)

3. **person 테이블 컬럼**
   - 현재 코드는 loginid, password, name, mf, address, tel, birth, class 사용
   - customer 컬럼 추가 필요 (이미지 요구사항)

4. **CLASS 값**
   - DB와 폼의 option value 일치 필수
   - 현재 코드: 'CST', 'MNG', 'GUEST'

---

## 🚀 빠른 적용

1. 두 파일 복사
2. 데이터베이스 customer 컬럼 추가 (없으면)
3. 서버 재시작
4. 테스트

끝!
