# 데이터베이스 설계 문서

## 프로젝트 견적 문의 시스템

### 테이블 구조

#### 1. project_inquiries (프로젝트 문의 메인 테이블)

```sql
CREATE TABLE project_inquiries (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL COMMENT '문의자 이름',
    company VARCHAR(200) COMMENT '회사명 (선택사항)',
    contact VARCHAR(200) NOT NULL COMMENT '연락처 (전화번호 또는 이메일)',
    project_description TEXT NOT NULL COMMENT '프로젝트 간단한 설명',
    project_type VARCHAR(50) NOT NULL COMMENT '프로젝트 타입 (publishing, website, webapp, saas, other)',
    project_type_other VARCHAR(200) COMMENT '기타 프로젝트 타입 상세',
    design VARCHAR(50) NOT NULL COMMENT '디자인 상태 (has_design, need_design)',
    additional_requests TEXT COMMENT '기타 요청사항',
    status VARCHAR(20) DEFAULT 'pending' COMMENT '문의 처리 상태 (pending, in_progress, completed, rejected)',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_created_at (created_at),
    INDEX idx_status (status),
    INDEX idx_project_type (project_type)
);
```

#### 2. inquiry_features (문의별 선택된 기능 테이블)

```sql
CREATE TABLE inquiry_features (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    inquiry_id BIGINT NOT NULL,
    feature_type VARCHAR(20) NOT NULL COMMENT '기능 타입 (basic, additional, custom)',
    feature_value VARCHAR(100) NOT NULL COMMENT '기능 값',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (inquiry_id) REFERENCES project_inquiries(id) ON DELETE CASCADE,
    INDEX idx_inquiry_id (inquiry_id),
    INDEX idx_feature_type (feature_type),
    UNIQUE KEY unique_inquiry_feature (inquiry_id, feature_type, feature_value)
);
```

#### 3. inquiry_pages (문의별 페이지 구성 테이블)

```sql
CREATE TABLE inquiry_pages (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    inquiry_id BIGINT NOT NULL,
    page_name VARCHAR(200) NOT NULL COMMENT '페이지 이름',
    page_description TEXT COMMENT '페이지 간단한 설명',
    page_order INT NOT NULL DEFAULT 0 COMMENT '페이지 순서',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (inquiry_id) REFERENCES project_inquiries(id) ON DELETE CASCADE,
    INDEX idx_inquiry_id (inquiry_id),
    INDEX idx_page_order (page_order)
);
```

### 기능별 enum 값 정의

#### project_type 값
- `publishing`: 퍼블리싱 (HTML/CSS/JS)
- `website`: 웹사이트 (CMS 기반)
- `webapp`: 웹앱 (React/Vue 등)
- `saas`: SaaS 플랫폼
- `other`: 기타

#### design 값
- `has_design`: 디자인 시안 있음
- `need_design`: 디자인부터 필요

#### feature_type 값
- `basic`: 기본 기능
- `additional`: 부가 기능
- `custom`: 커스텀 기능

#### 기본 기능 (basic features) 값
- `responsive`: 반응형
- `login`: 로그인
- `database`: 데이터베이스
- `api`: API 연동
- `seo`: SEO 최적화
- `security`: 보안 강화

#### 부가 기능 (additional features) 값
- `admin`: 관리자 페이지
- `payment`: 결제 시스템
- `board`: 게시판
- `search`: 검색 기능
- `chat`: 채팅
- `push`: 푸시 알림
- `analytics`: 분석 도구
- `social`: 소셜 로그인
- `email`: 이메일 발송
- `file_upload`: 파일 업로드
- `map`: 지도 연동
- `calendar`: 달력/일정

### 데이터 삽입 예시

#### 문의 데이터 삽입
```sql
-- 1. 메인 문의 정보 삽입
INSERT INTO project_inquiries (
    name, company, contact, project_description, 
    project_type, design, additional_requests
) VALUES (
    '홍길동', 
    '(주)코그로우', 
    'hong@cogrow.co.kr', 
    '중소기업을 위한 B2B 플랫폼 개발', 
    'webapp', 
    'need_design', 
    '모바일 앱도 고려 중입니다'
);

-- 2. 선택된 기능들 삽입
INSERT INTO inquiry_features (inquiry_id, feature_type, feature_value) VALUES
(1, 'basic', 'responsive'),
(1, 'basic', 'login'),
(1, 'basic', 'database'),
(1, 'additional', 'admin'),
(1, 'additional', 'payment'),
(1, 'custom', '실시간 알림 시스템'),
(1, 'custom', '대시보드 분석');

-- 3. 페이지 구성 삽입
INSERT INTO inquiry_pages (inquiry_id, page_name, page_description, page_order) VALUES
(1, '메인페이지', '회사 소개 및 주요 서비스 소개', 1),
(1, '로그인/회원가입', '사용자 인증 페이지', 2),
(1, '대시보드', '사용자별 맞춤 정보 표시', 3),
(1, '상품관리', '제품/서비스 등록 및 관리', 4),
(1, '결제페이지', '구독 및 결제 처리', 5);
```

### 조회 쿼리 예시

#### 전체 문의 정보 조회 (관리자용)
```sql
SELECT 
    pi.*,
    GROUP_CONCAT(DISTINCT CASE 
        WHEN if.feature_type = 'basic' THEN if.feature_value 
        END) as basic_features,
    GROUP_CONCAT(DISTINCT CASE 
        WHEN if.feature_type = 'additional' THEN if.feature_value 
        END) as additional_features,
    GROUP_CONCAT(DISTINCT CASE 
        WHEN if.feature_type = 'custom' THEN if.feature_value 
        END) as custom_features,
    COUNT(ip.id) as page_count
FROM project_inquiries pi
LEFT JOIN inquiry_features if ON pi.id = if.inquiry_id
LEFT JOIN inquiry_pages ip ON pi.id = ip.inquiry_id
GROUP BY pi.id
ORDER BY pi.created_at DESC;
```

#### 특정 문의의 상세 정보 조회
```sql
-- 문의 기본 정보
SELECT * FROM project_inquiries WHERE id = 1;

-- 선택된 기능들
SELECT feature_type, feature_value 
FROM inquiry_features 
WHERE inquiry_id = 1 
ORDER BY feature_type, feature_value;

-- 페이지 구성
SELECT page_name, page_description 
FROM inquiry_pages 
WHERE inquiry_id = 1 
ORDER BY page_order;
```

### 인덱스 설계

1. **기본 인덱스**: Primary Key (id)
2. **검색 인덱스**: 
   - `created_at`: 최신 문의 조회
   - `status`: 처리 상태별 조회
   - `project_type`: 프로젝트 타입별 조회
3. **외래키 인덱스**: `inquiry_id` (관련 테이블들)
4. **복합 유니크 인덱스**: `(inquiry_id, feature_type, feature_value)` 중복 기능 방지

### 확장성 고려사항

1. **파일 첨부**: 필요시 `inquiry_attachments` 테이블 추가 가능
2. **견적서 관리**: `quotes` 테이블로 견적 응답 관리
3. **커뮤니케이션 로그**: `inquiry_communications` 테이블로 대화 기록
4. **알림 시스템**: `notifications` 테이블로 알림 관리

### 성능 최적화

1. **파티셔닝**: 월별 파티셔닝으로 대용량 데이터 처리
2. **캐싱**: 자주 조회되는 통계 데이터 Redis 캐싱
3. **아카이빙**: 완료된 오래된 문의는 별도 아카이브 테이블로 이관