# Cogrow Project Analysis

## 🏗️ 프로젝트 개요
Cogrow는 프로젝트 문의 관리 시스템으로, 고객의 웹/앱 개발 문의를 접수하고 관리하는 풀스택 애플리케이션입니다.

---

## 🎨 Frontend Architecture & Design Principles

### 📋 기술 스택
- **React 19.1.1** - 최신 React 버전 사용
- **TypeScript 5.8.3** - 타입 안정성 확보
- **Vite 7.1.2** - 빠른 번들링 및 개발 서버
- **React Router DOM 7.8.2** - 클라이언트 사이드 라우팅
- **Tailwind CSS 3.4.17** - 유틸리티 퍼스트 CSS 프레임워크

### 🎯 디자인 원칙

#### 1. 브랜드 아이덴티티
```javascript
// tailwind.config.js에서 정의된 브랜드 컬러 시스템
colors: {
  brand: {
    50: '#f0f4ff',   // 매우 연한 보라
    100: '#e0e7ff',  // 연한 보라
    ...
    900: '#312e81',  // 진한 남색
    purple: '#8b5cf6',  // 메인 보라색
    blue: '#3b82f6',    // 메인 파란색
  }
}
```

#### 2. 그라데이션 시스템
- **Primary**: `linear-gradient(135deg, #8b5cf6 0%, #3b82f6 100%)`
- **Light**: `linear-gradient(135deg, #a78bfa 0%, #60a5fa 100%)`
- **Dark**: `linear-gradient(135deg, #7c3aed 0%, #2563eb 100%)`

#### 3. 타이포그래피
- **한글 폰트**: Suit 폰트 (100~700 weight 지원)
- **폰트 로딩**: CDN을 통한 웹폰트 로딩, `font-display: swap` 최적화

### 🏛️ 아키텍처 특징

#### 1. 컴포넌트 기반 아키텍처
```
frontend/src/
├── App.tsx              # 메인 애플리케이션 라우팅
├── pages/               # 페이지 컴포넌트 (예정)
│   ├── Homepage.tsx     # 홈페이지 (미구현)
│   └── InquiryPage.tsx  # 문의 페이지 (미구현)
├── App.css              # 컴포넌트별 스타일
└── index.css            # 글로벌 스타일 및 폰트 정의
```

#### 2. 라우팅 구조
- **SPA 라우팅**: React Router DOM 사용
- **간단한 구조**: 홈(`/`)과 문의(`/inquiry`) 페이지

#### 3. 개발 환경 최적화
- **ESLint**: 코드 품질 관리
- **PostCSS + Autoprefixer**: 브라우저 호환성
- **Hot Module Replacement**: 빠른 개발 피드백

---

## 🏢 Backend Architecture & DDD Design Patterns

### 📋 기술 스택
- **Spring Boot 3.5.5** - 최신 스프링 부트
- **Java 17** - 최신 LTS 자바 버전
- **Spring Data JPA** - ORM 및 데이터 접근
- **MySQL** - 관계형 데이터베이스
- **Lombok** - 보일러플레이트 코드 제거

### 🎯 DDD (Domain-Driven Design) 패턴 분석

#### 1. 도메인 모델 설계

**Aggregate Root**: `ProjectInquiry` (`src/main/java/com/cogrow/contract/model/ProjectInquiry.java:22`)
```java
@Entity
@Table(name = "project_inquiries")
public class ProjectInquiry {
    // 핵심 엔티티로 문의의 전체 생명주기 관리
    @OneToMany(mappedBy = "inquiry", cascade = CascadeType.ALL)
    private List<InquiryFeature> features;
    
    @OneToMany(mappedBy = "inquiry", cascade = CascadeType.ALL) 
    private List<InquiryPage> pages;
}
```

**Value Objects**:
- `ProjectType`, `DesignType`, `InquiryStatus`, `FeatureType` - 도메인 상태를 나타내는 열거형
- `BasicFeature`, `AdditionalFeature` - 기능 분류를 위한 값 객체

#### 2. Repository Pattern Implementation

**인터페이스 기반 설계**: `ProjectInquiryRepository` (`src/main/java/com/cogrow/contract/repository/ProjectInquiryRepository.java:18`)
```java
@Repository
public interface ProjectInquiryRepository extends JpaRepository<ProjectInquiry, Long> {
    // 도메인 특화 쿼리 메서드들
    Page<ProjectInquiry> findByStatusOrderByCreatedAtDesc(InquiryStatus status, Pageable pageable);
    
    @Query("SELECT pi FROM ProjectInquiry pi LEFT JOIN FETCH pi.features...")
    Optional<ProjectInquiry> findByIdWithDetails(@Param("id") Long id);
}
```

**특징**:
- **명시적 쿼리**: 복잡한 조인 쿼리는 `@Query`로 명시적 작성
- **성능 최적화**: Fetch Join으로 N+1 문제 해결
- **인덱스 전략**: 자주 사용되는 필드에 인덱스 설정

#### 3. Service Layer - Interface & Implementation 분리

**도메인 서비스**: `ProjectInquiryService` (`src/main/java/com/cogrow/contract/service/ProjectInquiryService.java:25`)
```java
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ProjectInquiryService {
    
    private final ProjectInquiryRepository projectInquiryRepository;
    
    @Transactional
    public ProjectInquiryResponse createInquiry(ProjectInquiryCreateRequest request) {
        // 도메인 로직과 비즈니스 규칙 처리
    }
}
```

**서비스 계층 특징**:
- **트랜잭션 관리**: `@Transactional` 어노테이션으로 ACID 보장
- **읽기 최적화**: `readOnly = true`로 성능 최적화
- **의존성 주입**: `@RequiredArgsConstructor`로 생성자 기반 주입

### 🏗️ Architecture Patterns

#### 1. Layered Architecture
```
Controller Layer (REST API)
    ↓
Service Layer (Business Logic)
    ↓
Repository Layer (Data Access)
    ↓
Entity Layer (Domain Model)
```

#### 2. API 설계 원칙

**RESTful API**: `ProjectInquiryController` (`src/main/java/com/cogrow/contract/controller/ProjectInquiryController.java:21`)
```java
@RestController
@RequestMapping("/api/inquiries")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
public class ProjectInquiryController {
    
    @PostMapping                              // POST /api/inquiries
    @GetMapping("/{id}")                     // GET /api/inquiries/{id}
    @GetMapping                              // GET /api/inquiries?page=0&size=10
    @GetMapping("/recent")                   // GET /api/inquiries/recent
}
```

**API Response 표준화**:
```java
public static class ApiResponse<T> {
    private boolean success;
    private String message;
    private T data;
    private String error;
}
```

#### 3. Entity Relationship Design

**일대다 관계 설계**:
- `ProjectInquiry` ← → `InquiryFeature` (1:N)
- `ProjectInquiry` ← → `InquiryPage` (1:N)
- **Cascade 전략**: `CascadeType.ALL` + `orphanRemoval = true`
- **지연 로딩**: `FetchType.LAZY`로 성능 최적화

### 🎯 DDD 패턴 구현 수준

#### ✅ 구현된 패턴
1. **Entity & Value Objects**: 도메인 모델 명확히 분리
2. **Repository Pattern**: 데이터 접근 추상화
3. **Aggregate Design**: ProjectInquiry를 중심으로 한 일관성 보장
4. **Domain Services**: 비즈니스 로직 캡슐화

#### 🔄 개선 가능한 영역
1. **Domain Events**: 도메인 이벤트 패턴 미적용
2. **Factory Pattern**: 복잡한 객체 생성 로직
3. **Specification Pattern**: 동적 쿼리 조건
4. **CQRS**: 읽기/쓰기 분리 패턴

---

## 🚀 Development Commands

### Frontend
```bash
cd frontend/
npm run dev          # 개발 서버 실행 (Vite)
npm run build        # TypeScript 컴파일 + 빌드
npm run lint         # ESLint 코드 검사
npm run preview      # 빌드 결과 미리보기
```

### Backend
```bash
./gradlew bootRun           # Spring Boot 애플리케이션 실행
./gradlew build             # 프로젝트 빌드
./gradlew test              # 단위 테스트 실행
```

---

## 🔧 개발 환경 설정

### 필수 요구사항
- **Node.js**: Frontend 개발 환경
- **Java 17**: Backend 개발 환경
- **MySQL**: 데이터베이스 서버

### 개발 서버 포트
- **Frontend**: `http://localhost:5173` (Vite 기본)
- **Backend**: `http://localhost:8080` (Spring Boot 기본)
- **CORS 설정**: Frontend 포트에서 Backend API 호출 허용

---

## 📝 현재 프로젝트 상태 및 개선사항

### ⚠️ 현재 상태
1. **Frontend 미완성**: 핵심 컴포넌트들(`Homepage`, `InquiryPage`) 미구현
2. **Backend 완성도 높음**: REST API, 데이터 모델, 비즈니스 로직 구현 완료

### 🎯 다음 단계 개발 사항
1. **Frontend 페이지 구현**: Homepage.tsx, InquiryPage.tsx 개발
2. **API 연동**: Axios/Fetch를 통한 Backend API 통신
3. **상태 관리**: React Context 또는 상태 관리 라이브러리 도입
4. **폼 검증**: 사용자 입력 검증 로직 구현
5. **UI/UX 컴포넌트**: 재사용 가능한 UI 컴포넌트 라이브러리 구축