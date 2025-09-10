package com.cogrow.member.controller;

import com.cogrow.member.dto.LoginResponse;
import com.cogrow.member.dto.MemberLoginRequest;
import com.cogrow.member.dto.MemberRegisterRequest;
import com.cogrow.member.dto.MemberResponse;
import com.cogrow.member.service.MemberService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/members")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
public class MemberController {
    
    private final MemberService memberService;
    
    /**
     * 회원가입
     * POST /api/members/register
     */
    @PostMapping("/register")
    public ResponseEntity<ApiResponse<MemberResponse>> register(@Valid @RequestBody MemberRegisterRequest request) {
        log.info("Member registration request for email: {}", request.getEmail());
        
        try {
            MemberResponse response = memberService.register(request);
            
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("회원가입이 완료되었습니다.", response));
                    
        } catch (IllegalArgumentException e) {
            log.warn("Registration failed: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(e.getMessage()));
                    
        } catch (Exception e) {
            log.error("Error during member registration", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("회원가입 중 오류가 발생했습니다."));
        }
    }
    
    /**
     * 로그인
     * POST /api/members/login
     */
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(@Valid @RequestBody MemberLoginRequest request) {
        log.info("Login request for email: {}", request.getEmail());
        
        try {
            LoginResponse response = memberService.login(request);
            
            return ResponseEntity.ok(ApiResponse.success("로그인이 완료되었습니다.", response));
            
        } catch (IllegalArgumentException e) {
            log.warn("Login failed: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(e.getMessage()));
                    
        } catch (Exception e) {
            log.error("Error during member login", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("로그인 중 오류가 발생했습니다."));
        }
    }
    
    /**
     * 회원 정보 조회
     * GET /api/members/{id}
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<MemberResponse>> getMember(@PathVariable Long id) {
        log.info("Get member request for ID: {}", id);
        
        try {
            MemberResponse response = memberService.getMember(id);
            
            return ResponseEntity.ok(ApiResponse.success("회원 정보를 조회했습니다.", response));
            
        } catch (IllegalArgumentException e) {
            log.warn("Member not found: {}", e.getMessage());
            return ResponseEntity.notFound().build();
            
        } catch (Exception e) {
            log.error("Error getting member with ID: {}", id, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("회원 정보 조회 중 오류가 발생했습니다."));
        }
    }
    
    /**
     * 모든 회원 조회 (관리자 전용)
     * GET /api/members
     */
    @GetMapping
    public ResponseEntity<ApiResponse<List<MemberResponse>>> getAllMembers(
            @RequestParam String adminEmail) {
        log.info("Get all members request by admin: {}", adminEmail);
        
        try {
            List<MemberResponse> response = memberService.getAllMembers(adminEmail);
            
            return ResponseEntity.ok(ApiResponse.success("회원 목록을 조회했습니다.", response));
            
        } catch (IllegalArgumentException e) {
            log.warn("Access denied: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error(e.getMessage()));
                    
        } catch (Exception e) {
            log.error("Error getting all members", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("회원 목록 조회 중 오류가 발생했습니다."));
        }
    }
    
    /**
     * 회원 상태 변경 (관리자 전용)
     * PUT /api/members/{id}/status
     */
    @PutMapping("/{id}/status")
    public ResponseEntity<ApiResponse<MemberResponse>> updateMemberStatus(
            @PathVariable Long id,
            @RequestParam String status,
            @RequestParam String adminEmail) {
        log.info("Update member status request: ID={}, status={}, admin={}", id, status, adminEmail);
        
        try {
            MemberResponse response = memberService.updateMemberStatus(id, status, adminEmail);
            
            return ResponseEntity.ok(ApiResponse.success("회원 상태가 변경되었습니다.", response));
            
        } catch (IllegalArgumentException e) {
            log.warn("Status update failed: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(e.getMessage()));
                    
        } catch (Exception e) {
            log.error("Error updating member status", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("회원 상태 변경 중 오류가 발생했습니다."));
        }
    }
    
    /**
     * 최근 가입 회원 조회 (관리자 전용)
     * GET /api/members/recent
     */
    @GetMapping("/recent")
    public ResponseEntity<ApiResponse<List<MemberResponse>>> getRecentMembers(
            @RequestParam String adminEmail) {
        log.info("Get recent members request by admin: {}", adminEmail);
        
        try {
            List<MemberResponse> response = memberService.getRecentMembers(adminEmail);
            
            return ResponseEntity.ok(ApiResponse.success("최근 가입 회원을 조회했습니다.", response));
            
        } catch (IllegalArgumentException e) {
            log.warn("Access denied: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error(e.getMessage()));
                    
        } catch (Exception e) {
            log.error("Error getting recent members", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("최근 가입 회원 조회 중 오류가 발생했습니다."));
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