package com.cogrow.contract.controller;

import com.cogrow.contract.dto.ProjectInquiryCreateRequest;
import com.cogrow.contract.dto.ProjectInquiryListResponse;
import com.cogrow.contract.dto.ProjectInquiryResponse;
import com.cogrow.contract.dto.StatusUpdateRequest;
import com.cogrow.contract.service.ProjectInquiryService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/inquiries")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"}) // 프론트엔드 개발 서버
public class ProjectInquiryController {
    
    private final ProjectInquiryService projectInquiryService;
    
    /**
     * 프로젝트 문의 생성
     * POST /api/inquiries
     */
    @PostMapping
    public ResponseEntity<ApiResponse<ProjectInquiryResponse>> createInquiry(
            @RequestBody ProjectInquiryCreateRequest request) {
        
        log.info("Received project inquiry creation request for: {}", request.getName());
        
        try {
            ProjectInquiryResponse response = projectInquiryService.createInquiry(request);
            
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("프로젝트 문의가 성공적으로 등록되었습니다.", response));
            
        } catch (IllegalArgumentException e) {
            log.warn("Invalid request data: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("잘못된 요청 데이터입니다: " + e.getMessage()));
            
        } catch (Exception e) {
            log.error("Error creating project inquiry", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("문의 등록 중 오류가 발생했습니다."));
        }
    }
    
    /**
     * 프로젝트 문의 상세 조회
     * GET /api/inquiries/{id}
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ProjectInquiryResponse>> getInquiry(@PathVariable Long id) {
        
        log.info("Fetching project inquiry with ID: {}", id);
        
        try {
            ProjectInquiryResponse response = projectInquiryService.getInquiry(id);
            
            return ResponseEntity.ok(ApiResponse.success("문의 정보를 성공적으로 조회했습니다.", response));
            
        } catch (RuntimeException e) {
            log.warn("Project inquiry not found with ID: {}", id);
            return ResponseEntity.notFound().build();
            
        } catch (Exception e) {
            log.error("Error fetching project inquiry with ID: {}", id, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("문의 조회 중 오류가 발생했습니다."));
        }
    }
    
    /**
     * 프로젝트 문의 목록 조회 (페이징)
     * GET /api/inquiries?page=0&size=10&status=pending
     */
    @GetMapping
    public ResponseEntity<ApiResponse<Page<ProjectInquiryResponse>>> getInquiries(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String status) {
        
        log.info("Fetching inquiries - page: {}, size: {}, status: {}", page, size, status);
        
        try {
            Page<ProjectInquiryResponse> response = projectInquiryService.getInquiries(page, size, status);
            
            return ResponseEntity.ok(ApiResponse.success("문의 목록을 성공적으로 조회했습니다.", response));
            
        } catch (IllegalArgumentException e) {
            log.warn("Invalid request parameters: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("잘못된 요청 파라미터입니다: " + e.getMessage()));
            
        } catch (Exception e) {
            log.error("Error fetching inquiries list", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("문의 목록 조회 중 오류가 발생했습니다."));
        }
    }
    
    /**
     * 최근 프로젝트 문의 조회 (최대 10개)
     * GET /api/inquiries/recent
     */
    @GetMapping("/recent")
    public ResponseEntity<ApiResponse<List<ProjectInquiryListResponse>>> getRecentInquiries() {
        
        log.info("Fetching recent project inquiries");
        
        try {
            List<ProjectInquiryListResponse> response = projectInquiryService.getRecentInquiries();
            
            return ResponseEntity.ok(ApiResponse.success("최근 문의 목록을 성공적으로 조회했습니다.", response));
            
        } catch (Exception e) {
            log.error("Error fetching recent inquiries", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("최근 문의 조회 중 오류가 발생했습니다."));
        }
    }
    
    /**
     * 문의 상태 업데이트
     * PATCH /api/inquiries/{id}/status
     */
    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse<ProjectInquiryResponse>> updateInquiryStatus(
            @PathVariable Long id,
            @RequestBody StatusUpdateRequest request) {
        
        log.info("Updating inquiry status - ID: {}, Status: {}", id, request.getStatus());
        
        try {
            ProjectInquiryResponse response = projectInquiryService.updateStatus(id, request.getStatus());
            
            return ResponseEntity.ok(ApiResponse.success("문의 상태가 성공적으로 업데이트되었습니다.", response));
            
        } catch (RuntimeException e) {
            log.warn("Error updating inquiry status: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(e.getMessage()));
            
        } catch (Exception e) {
            log.error("Error updating inquiry status for ID: {}", id, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("상태 업데이트 중 오류가 발생했습니다."));
        }
    }
    
    /**
     * API 응답 래퍼 클래스
     */
    public static class ApiResponse<T> {
        private boolean success;
        private String message;
        private T data;
        private String error;
        
        private ApiResponse(boolean success, String message, T data, String error) {
            this.success = success;
            this.message = message;
            this.data = data;
            this.error = error;
        }
        
        public static <T> ApiResponse<T> success(String message, T data) {
            return new ApiResponse<>(true, message, data, null);
        }
        
        public static <T> ApiResponse<T> error(String error) {
            return new ApiResponse<>(false, null, null, error);
        }
        
        // Getters
        public boolean isSuccess() { return success; }
        public String getMessage() { return message; }
        public T getData() { return data; }
        public String getError() { return error; }
    }
}