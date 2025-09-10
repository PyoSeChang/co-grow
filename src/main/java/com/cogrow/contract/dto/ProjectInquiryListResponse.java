package com.cogrow.contract.dto;

import com.cogrow.contract.model.InquiryStatus;
import com.cogrow.contract.model.ProjectType;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class ProjectInquiryListResponse {
    
    private Long id;
    private String name;
    private String company;
    private String email;
    private String phone;
    private Long memberId; // 연관된 멤버 ID (있는 경우)
    private String projectDescription;
    private ProjectType projectType;
    private InquiryStatus status;
    private LocalDateTime createdAt;
    
    // 요약 정보
    private int featureCount;
    private int pageCount;
}