package com.cogrow.contract.dto;

import lombok.Data;
import java.util.List;

@Data
public class ProjectInquiryCreateRequest {
    
    private String name;
    private String company;
    private String email;
    private String phone;
    private Long memberId; // 선택적 - 로그인한 사용자의 ID
    private String projectDescription;
    private String projectType;
    private String projectTypeOther;
    private String design;
    private List<String> basicFeatures;
    private List<String> additionalFeatures;
    private List<String> customFeatures;
    private List<PageRequest> pages;
    private String additionalRequests;
    
    @Data
    public static class PageRequest {
        private String name;
        private String description;
    }
}