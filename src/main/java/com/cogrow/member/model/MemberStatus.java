package com.cogrow.member.model;

import lombok.Getter;

@Getter
public enum MemberStatus {
    ACTIVE("active", "활성"),
    INACTIVE("inactive", "비활성"),
    SUSPENDED("suspended", "정지");
    
    private final String code;
    private final String description;
    
    MemberStatus(String code, String description) {
        this.code = code;
        this.description = description;
    }
    
    public static MemberStatus fromCode(String code) {
        for (MemberStatus status : MemberStatus.values()) {
            if (status.code.equals(code)) {
                return status;
            }
        }
        throw new IllegalArgumentException("Unknown member status code: " + code);
    }
}