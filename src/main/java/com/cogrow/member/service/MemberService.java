package com.cogrow.member.service;

import com.cogrow.member.dto.LoginResponse;
import com.cogrow.member.dto.MemberLoginRequest;
import com.cogrow.member.dto.MemberRegisterRequest;
import com.cogrow.member.dto.MemberResponse;
import com.cogrow.member.model.Member;
import com.cogrow.member.model.MemberRole;
import com.cogrow.member.model.MemberStatus;
import com.cogrow.member.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MemberService {
    
    private final MemberRepository memberRepository;
    private final PasswordEncoder passwordEncoder;
    
    /**
     * 회원가입
     */
    @Transactional
    public MemberResponse register(MemberRegisterRequest request) {
        log.info("Registering new member: {}", request.getEmail());
        
        // 이미 가입된 이메일 확인
        if (memberRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("이미 가입된 이메일입니다: " + request.getEmail());
        }
        
        
        // 회원 생성
        Member member = new Member(
            request.getEmail(),
            request.getName(),
            passwordEncoder.encode(request.getPassword())
        );
        member.setPhone(request.getPhone());
        member.setCompany(request.getCompany());
        
        Member savedMember = memberRepository.save(member);
        log.info("Member registered successfully: {}", savedMember.getEmail());
        
        return MemberResponse.from(savedMember);
    }
    
    /**
     * 로그인
     */
    @Transactional
    public LoginResponse login(MemberLoginRequest request) {
        log.info("Login attempt for email: {}", request.getEmail());
        
        Member member = memberRepository.findByEmail(request.getEmail())
            .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 이메일입니다"));
        
        if (!member.isActive()) {
            throw new IllegalArgumentException("비활성화된 계정입니다");
        }
        
        if (!passwordEncoder.matches(request.getPassword(), member.getPassword())) {
            throw new IllegalArgumentException("비밀번호가 올바르지 않습니다");
        }
        
        // 마지막 로그인 시간 업데이트
        member.updateLastLoginAt();
        memberRepository.save(member);
        
        log.info("Login successful for member: {}", member.getEmail());
        
        // JWT 토큰 생성 (현재는 임시로 이메일 반환)
        String token = "temp_token_" + member.getEmail();
        
        return new LoginResponse(token, MemberResponse.from(member));
    }
    
    /**
     * 회원 정보 조회
     */
    public MemberResponse getMember(Long memberId) {
        Member member = memberRepository.findById(memberId)
            .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 회원입니다"));
        
        return MemberResponse.from(member);
    }
    
    /**
     * 이메일로 회원 조회
     */
    public MemberResponse getMemberByEmail(String email) {
        Member member = memberRepository.findByEmail(email)
            .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 회원입니다"));
        
        return MemberResponse.from(member);
    }
    
    /**
     * 모든 회원 조회 (관리자 전용)
     */
    public List<MemberResponse> getAllMembers(String currentUserEmail) {
        // 현재 사용자가 관리자인지 확인
        Member currentUser = memberRepository.findByEmail(currentUserEmail)
            .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 회원입니다"));
        
        if (!currentUser.isAdmin()) {
            throw new IllegalArgumentException("관리자만 접근 가능합니다");
        }
        
        List<Member> members = memberRepository.findAll();
        return members.stream()
            .map(MemberResponse::from)
            .collect(Collectors.toList());
    }
    
    /**
     * 회원 상태 변경 (관리자 전용)
     */
    @Transactional
    public MemberResponse updateMemberStatus(Long memberId, String status, String currentUserEmail) {
        // 현재 사용자가 관리자인지 확인
        Member currentUser = memberRepository.findByEmail(currentUserEmail)
            .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 회원입니다"));
        
        if (!currentUser.isAdmin()) {
            throw new IllegalArgumentException("관리자만 접근 가능합니다");
        }
        
        Member member = memberRepository.findById(memberId)
            .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 회원입니다"));
        
        MemberStatus memberStatus = MemberStatus.fromCode(status);
        member.setStatus(memberStatus);
        
        Member updatedMember = memberRepository.save(member);
        log.info("Member status updated: {} -> {}", member.getEmail(), status);
        
        return MemberResponse.from(updatedMember);
    }
    
    /**
     * 최근 가입 회원 조회 (관리자 전용)
     */
    public List<MemberResponse> getRecentMembers(String currentUserEmail) {
        // 현재 사용자가 관리자인지 확인
        Member currentUser = memberRepository.findByEmail(currentUserEmail)
            .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 회원입니다"));
        
        if (!currentUser.isAdmin()) {
            throw new IllegalArgumentException("관리자만 접근 가능합니다");
        }
        
        LocalDateTime oneMonthAgo = LocalDateTime.now().minusMonths(1);
        List<Member> recentMembers = memberRepository.findRecentMembers(oneMonthAgo);
        
        return recentMembers.stream()
            .map(MemberResponse::from)
            .collect(Collectors.toList());
    }
}