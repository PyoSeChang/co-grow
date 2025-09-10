package com.cogrow.member.model;

import lombok.Getter;

@Getter
public enum MemberRole {
    USER("user", "일반 사용자"),
    ADMIN("admin", "관리자");
    
    private final String code;
    private final String description;
    
    MemberRole(String code, String description) {
        this.code = code;
        this.description = description;
    }
    
    public static MemberRole fromCode(String code) {
        for (MemberRole role : MemberRole.values()) {
            if (role.code.equals(code)) {
                return role;
            }
        }
        throw new IllegalArgumentException("Unknown member role code: " + code);
    }
}