package com.cogrow.contract.model;

import lombok.Getter;

@Getter
public enum InquiryStatus {
    PENDING("pending", "대기중"),
    REVIEWED("reviewed", "검토중"),
    COMPLETED("completed", "완료"),
    REJECTED("rejected", "거절");
    
    private final String code;
    private final String description;
    
    InquiryStatus(String code, String description) {
        this.code = code;
        this.description = description;
    }
    
    public static InquiryStatus fromCode(String code) {
        for (InquiryStatus status : InquiryStatus.values()) {
            if (status.code.equals(code)) {
                return status;
            }
        }
        throw new IllegalArgumentException("Unknown inquiry status code: " + code);
    }
}