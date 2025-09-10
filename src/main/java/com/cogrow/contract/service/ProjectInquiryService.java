package com.cogrow.contract.service;

import com.cogrow.contract.dto.ProjectInquiryCreateRequest;
import com.cogrow.contract.dto.ProjectInquiryListResponse;
import com.cogrow.contract.dto.ProjectInquiryResponse;
import com.cogrow.contract.model.*;
import com.cogrow.contract.repository.ProjectInquiryRepository;
import com.cogrow.member.model.Member;
import com.cogrow.member.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.IntStream;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ProjectInquiryService {
    
    private final ProjectInquiryRepository projectInquiryRepository;
    private final MemberRepository memberRepository;
    
    @Transactional
    public ProjectInquiryResponse createInquiry(ProjectInquiryCreateRequest request) {
        log.info("Creating new project inquiry for: {}", request.getName());
        
        // 간단한 null 체크만 수행 (프론트엔드에서 이미 검증됨)
        if (request.getName() == null || request.getName().trim().isEmpty()) {
            throw new IllegalArgumentException("Name is required");
        }
        if (request.getEmail() == null || request.getEmail().trim().isEmpty()) {
            throw new IllegalArgumentException("Email is required");
        }
        if (request.getProjectDescription() == null || request.getProjectDescription().trim().isEmpty()) {
            throw new IllegalArgumentException("Project description is required");
        }
        
        // 메인 엔티티 생성
        ProjectInquiry inquiry = new ProjectInquiry();
        inquiry.setName(request.getName().trim());
        inquiry.setCompany(request.getCompany() != null ? request.getCompany().trim() : null);
        inquiry.setEmail(request.getEmail().trim());
        inquiry.setPhone(request.getPhone() != null ? request.getPhone().trim() : null);
        
        // 멤버 연결 (있는 경우)
        if (request.getMemberId() != null) {
            Member member = memberRepository.findById(request.getMemberId()).orElse(null);
            if (member != null) {
                inquiry.setMember(member);
                log.info("Linked inquiry to member: {}", member.getEmail());
            }
        }
        inquiry.setProjectDescription(request.getProjectDescription().trim());
        inquiry.setProjectType(ProjectType.fromCode(request.getProjectType()));
        inquiry.setProjectTypeOther(request.getProjectTypeOther() != null ? request.getProjectTypeOther().trim() : null);
        inquiry.setDesign(DesignType.fromCode(request.getDesign()));
        inquiry.setAdditionalRequests(request.getAdditionalRequests() != null ? request.getAdditionalRequests().trim() : null);
        inquiry.setStatus(InquiryStatus.PENDING);
        
        // 기능 엔티티들 생성
        List<InquiryFeature> features = new ArrayList<>();
        
        // 기본 기능들
        if (request.getBasicFeatures() != null) {
            for (String feature : request.getBasicFeatures()) {
                features.add(new InquiryFeature(inquiry, FeatureType.BASIC, feature));
            }
        }
        
        // 부가 기능들
        if (request.getAdditionalFeatures() != null) {
            for (String feature : request.getAdditionalFeatures()) {
                features.add(new InquiryFeature(inquiry, FeatureType.ADDITIONAL, feature));
            }
        }
        
        // 커스텀 기능들
        if (request.getCustomFeatures() != null) {
            for (String feature : request.getCustomFeatures()) {
                if (feature != null && !feature.trim().isEmpty()) {
                    features.add(new InquiryFeature(inquiry, FeatureType.CUSTOM, feature.trim()));
                }
            }
        }
        
        inquiry.setFeatures(features);
        
        // 페이지 엔티티들 생성
        List<InquiryPage> pages = new ArrayList<>();
        if (request.getPages() != null) {
            IntStream.range(0, request.getPages().size())
                    .forEach(i -> {
                        ProjectInquiryCreateRequest.PageRequest pageRequest = request.getPages().get(i);
                        if (pageRequest.getName() != null && !pageRequest.getName().trim().isEmpty()) {
                            pages.add(new InquiryPage(inquiry, 
                                    pageRequest.getName().trim(), 
                                    pageRequest.getDescription(), 
                                    i + 1));
                        }
                    });
        }
        
        inquiry.setPages(pages);
        
        // 저장
        ProjectInquiry savedInquiry = projectInquiryRepository.save(inquiry);
        
        log.info("Created project inquiry with ID: {}", savedInquiry.getId());
        
        return convertToResponse(savedInquiry);
    }
    
    public ProjectInquiryResponse getInquiry(Long id) {
        log.info("Fetching project inquiry with ID: {}", id);
        
        ProjectInquiry inquiry = projectInquiryRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new RuntimeException("Project inquiry not found with ID: " + id));
        
        return convertToResponse(inquiry);
    }
    
    public Page<ProjectInquiryResponse> getInquiries(int page, int size, String status) {
        log.info("Fetching project inquiries - page: {}, size: {}, status: {}", page, size, status);
        
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        
        // 1단계: ID만 페이징 조회
        Page<Long> inquiryIds;
        if (status != null && !status.isEmpty()) {
            InquiryStatus inquiryStatus = InquiryStatus.fromCode(status);
            inquiryIds = projectInquiryRepository.findIdsByStatusOrderByCreatedAtDesc(inquiryStatus, pageable);
        } else {
            inquiryIds = projectInquiryRepository.findAllIdsOrderByCreatedAtDesc(pageable);
        }
        
        // 2단계: ID 리스트로 기본 조회 및 연관 엔티티 로딩
        List<ProjectInquiry> inquiries = List.of();
        if (!inquiryIds.getContent().isEmpty()) {
            List<Long> ids = inquiryIds.getContent();
            
            // 기본 정보 조회
            inquiries = projectInquiryRepository.findByIds(ids);
            
            // Features 배치 로딩
            projectInquiryRepository.findByIdsWithFeatures(ids);
            
            // Pages 배치 로딩
            projectInquiryRepository.findByIdsWithPages(ids);
        }
        
        // 페이지 정보와 함께 반환
        return new PageImpl<>(
            inquiries.stream().map(this::convertToResponse).toList(),
            pageable,
            inquiryIds.getTotalElements()
        );
    }
    
    public List<ProjectInquiryListResponse> getRecentInquiries() {
        log.info("Fetching recent project inquiries");
        
        List<ProjectInquiry> recentInquiries = projectInquiryRepository.findTop10ByOrderByCreatedAtDesc();
        
        return recentInquiries.stream()
                .map(this::convertToListResponse)
                .toList();
    }
    
    @Transactional
    public ProjectInquiryResponse updateStatus(Long id, String statusCode) {
        log.info("Updating inquiry status - ID: {}, Status: {}", id, statusCode);
        
        ProjectInquiry inquiry = projectInquiryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("문의를 찾을 수 없습니다. ID: " + id));
        
        try {
            InquiryStatus newStatus = InquiryStatus.valueOf(statusCode);
            inquiry.setStatus(newStatus);
            
            ProjectInquiry savedInquiry = projectInquiryRepository.save(inquiry);
            log.info("Updated inquiry status successfully - ID: {}, New Status: {}", id, newStatus);
            
            return convertToResponse(savedInquiry);
            
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("잘못된 상태값입니다: " + statusCode);
        }
    }
    
    private ProjectInquiryResponse convertToResponse(ProjectInquiry inquiry) {
        List<ProjectInquiryResponse.FeatureResponse> featureResponses = List.of();
        if (inquiry.getFeatures() != null) {
            featureResponses = inquiry.getFeatures().stream()
                    .map(feature -> ProjectInquiryResponse.FeatureResponse.builder()
                            .featureType(feature.getFeatureType().getCode())
                            .featureValue(feature.getFeatureValue())
                            .build())
                    .toList();
        }
        
        List<ProjectInquiryResponse.PageResponse> pageResponses = List.of();
        if (inquiry.getPages() != null) {
            pageResponses = inquiry.getPages().stream()
                    .map(page -> ProjectInquiryResponse.PageResponse.builder()
                            .pageName(page.getPageName())
                            .pageDescription(page.getPageDescription())
                            .pageOrder(page.getPageOrder())
                            .build())
                    .toList();
        }
        
        return ProjectInquiryResponse.builder()
                .id(inquiry.getId())
                .name(inquiry.getName())
                .company(inquiry.getCompany())
                .email(inquiry.getEmail())
                .phone(inquiry.getPhone())
                .memberId(inquiry.getMember() != null ? inquiry.getMember().getId() : null)
                .projectDescription(inquiry.getProjectDescription())
                .projectType(inquiry.getProjectType().name())
                .projectTypeOther(inquiry.getProjectTypeOther())
                .design(inquiry.getDesign().name())
                .additionalRequests(inquiry.getAdditionalRequests())
                .status(inquiry.getStatus().name())
                .createdAt(inquiry.getCreatedAt())
                .updatedAt(inquiry.getUpdatedAt())
                .features(featureResponses)
                .pages(pageResponses)
                .build();
    }
    
    private ProjectInquiryListResponse convertToListResponse(ProjectInquiry inquiry) {
        return ProjectInquiryListResponse.builder()
                .id(inquiry.getId())
                .name(inquiry.getName())
                .company(inquiry.getCompany())
                .email(inquiry.getEmail())
                .phone(inquiry.getPhone())
                .memberId(inquiry.getMember() != null ? inquiry.getMember().getId() : null)
                .projectDescription(inquiry.getProjectDescription())
                .projectType(inquiry.getProjectType())
                .status(inquiry.getStatus())
                .createdAt(inquiry.getCreatedAt())
                .featureCount(inquiry.getFeatures() != null ? inquiry.getFeatures().size() : 0)
                .pageCount(inquiry.getPages() != null ? inquiry.getPages().size() : 0)
                .build();
    }
}