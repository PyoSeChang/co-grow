# 프로젝트 견적 문의 API 문서

## 개요
프론트엔드에서 작성한 프로젝트 견적 문의 폼 데이터를 처리하는 REST API입니다.

## Base URL
```
http://localhost:8080/api/inquiries
```

## API 엔드포인트

### 1. 프로젝트 문의 생성

**POST** `/api/inquiries`

프로젝트 견적 문의를 생성합니다.

#### Request Body
```json
{
  "name": "홍길동",
  "company": "(주)코그로우",
  "contact": "hong@cogrow.co.kr",
  "projectDescription": "중소기업을 위한 B2B 플랫폼 개발",
  "projectType": "webapp",
  "projectTypeOther": null,
  "design": "need_design",
  "basicFeatures": ["responsive", "login", "database"],
  "additionalFeatures": ["admin", "payment"],
  "customFeatures": ["실시간 알림 시스템", "대시보드 분석"],
  "pages": [
    {
      "name": "메인페이지",
      "description": "회사 소개 및 주요 서비스 소개"
    },
    {
      "name": "로그인/회원가입",
      "description": "사용자 인증 페이지"
    }
  ],
  "additionalRequests": "모바일 앱도 고려 중입니다"
}
```

#### Response (201 Created)
```json
{
  "success": true,
  "message": "프로젝트 문의가 성공적으로 등록되었습니다.",
  "data": {
    "id": 1,
    "name": "홍길동",
    "company": "(주)코그로우",
    "contact": "hong@cogrow.co.kr",
    "projectDescription": "중소기업을 위한 B2B 플랫폼 개발",
    "projectType": "WEBAPP",
    "projectTypeOther": null,
    "design": "NEED_DESIGN",
    "additionalRequests": "모바일 앱도 고려 중입니다",
    "status": "PENDING",
    "createdAt": "2024-01-15T10:30:00",
    "updatedAt": "2024-01-15T10:30:00",
    "features": [
      {
        "featureType": "basic",
        "featureValue": "responsive"
      },
      {
        "featureType": "additional",
        "featureValue": "admin"
      },
      {
        "featureType": "custom",
        "featureValue": "실시간 알림 시스템"
      }
    ],
    "pages": [
      {
        "pageName": "메인페이지",
        "pageDescription": "회사 소개 및 주요 서비스 소개",
        "pageOrder": 1
      },
      {
        "pageName": "로그인/회원가입",
        "pageDescription": "사용자 인증 페이지",
        "pageOrder": 2
      }
    ]
  },
  "error": null
}
```

### 2. 프로젝트 문의 상세 조회

**GET** `/api/inquiries/{id}`

특정 프로젝트 문의의 상세 정보를 조회합니다.

#### Response (200 OK)
```json
{
  "success": true,
  "message": "문의 정보를 성공적으로 조회했습니다.",
  "data": {
    // 위와 동일한 구조
  },
  "error": null
}
```

#### Response (404 Not Found)
문의가 존재하지 않는 경우

### 3. 프로젝트 문의 목록 조회

**GET** `/api/inquiries?page=0&size=10&status=pending`

프로젝트 문의 목록을 페이징으로 조회합니다.

#### Query Parameters
- `page`: 페이지 번호 (기본값: 0)
- `size`: 페이지 크기 (기본값: 10)
- `status`: 문의 상태 필터 (선택사항)
  - `pending`: 대기중
  - `in_progress`: 처리중
  - `completed`: 완료
  - `rejected`: 반려

#### Response (200 OK)
```json
{
  "success": true,
  "message": "문의 목록을 성공적으로 조회했습니다.",
  "data": {
    "content": [
      {
        "id": 1,
        "name": "홍길동",
        "company": "(주)코그로우",
        "contact": "hong@cogrow.co.kr",
        "projectDescription": "중소기업을 위한 B2B 플랫폼 개발",
        "projectType": "WEBAPP",
        "status": "PENDING",
        "createdAt": "2024-01-15T10:30:00",
        "featureCount": 5,
        "pageCount": 4
      }
    ],
    "pageable": {
      "sort": {
        "sorted": true,
        "unsorted": false
      },
      "pageNumber": 0,
      "pageSize": 10
    },
    "totalElements": 1,
    "totalPages": 1,
    "first": true,
    "last": true,
    "numberOfElements": 1
  },
  "error": null
}
```

### 4. 최근 프로젝트 문의 조회

**GET** `/api/inquiries/recent`

최근 10개의 프로젝트 문의를 조회합니다.

#### Response (200 OK)
```json
{
  "success": true,
  "message": "최근 문의 목록을 성공적으로 조회했습니다.",
  "data": [
    {
      "id": 1,
      "name": "홍길동",
      "company": "(주)코그로우",
      "contact": "hong@cogrow.co.kr",
      "projectDescription": "중소기업을 위한 B2B 플랫폼 개발",
      "projectType": "WEBAPP",
      "status": "PENDING",
      "createdAt": "2024-01-15T10:30:00",
      "featureCount": 5,
      "pageCount": 4
    }
  ],
  "error": null
}
```

## 에러 응답

### 400 Bad Request
잘못된 요청 데이터인 경우
```json
{
  "success": false,
  "message": null,
  "data": null,
  "error": "잘못된 요청 데이터입니다: 이름을 입력해주세요."
}
```

### 500 Internal Server Error
서버 내부 오류가 발생한 경우
```json
{
  "success": false,
  "message": null,
  "data": null,
  "error": "문의 등록 중 오류가 발생했습니다."
}
```

## 데이터 타입 정의

### ProjectType
- `PUBLISHING`: 퍼블리싱 (HTML/CSS/JS)
- `WEBSITE`: 웹사이트 (CMS 기반)
- `WEBAPP`: 웹앱 (React/Vue 등)
- `SAAS`: SaaS 플랫폼
- `OTHER`: 기타

### DesignType
- `HAS_DESIGN`: 디자인 시안 있음
- `NEED_DESIGN`: 디자인부터 필요

### InquiryStatus
- `PENDING`: 대기중
- `IN_PROGRESS`: 처리중
- `COMPLETED`: 완료
- `REJECTED`: 반려

### FeatureType
- `basic`: 기본 기능
- `additional`: 부가 기능
- `custom`: 커스텀 기능

## 유효성 검사

### 필수 필드
- `name`: 이름 (최대 100자)
- `contact`: 연락처 (최대 200자)
- `projectDescription`: 프로젝트 설명
- `projectType`: 프로젝트 타입
- `design`: 디자인 옵션
- `pages`: 페이지 목록 (최소 1개)

### 선택 필드
- `company`: 회사명 (최대 200자)
- `projectTypeOther`: 기타 프로젝트 타입 (최대 200자)
- `basicFeatures`: 기본 기능 목록
- `additionalFeatures`: 부가 기능 목록
- `customFeatures`: 커스텀 기능 목록
- `additionalRequests`: 기타 요청사항

## CORS 설정
개발 환경에서 프론트엔드 접근을 위해 다음 도메인이 허용됩니다:
- `http://localhost:5173` (Vite 개발 서버)
- `http://localhost:3000` (기타 개발 서버)