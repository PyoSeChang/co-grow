package com.cogrow.contract.dto;

import com.cogrow.contract.model.InquiryStatus;
import com.cogrow.contract.model.ProjectType;
import com.cogrow.contract.model.DesignType;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class ProjectInquiryResponse {
    
    private Long id;
    private String name;
    private String company;
    private String email;
    private String phone;
    private Long memberId; // 연관된 멤버 ID (있는 경우)
    private String projectDescription;
    private String projectType;
    private String projectTypeOther;
    private String design;
    private String additionalRequests;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    private List<FeatureResponse> features;
    private List<PageResponse> pages;
    
    @Data
    @Builder
    public static class FeatureResponse {
        private String featureType;
        private String featureValue;
    }
    
    @Data
    @Builder
    public static class PageResponse {
        private String pageName;
        private String pageDescription;
        private Integer pageOrder;
    }
}