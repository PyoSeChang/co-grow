package com.cogrow.contract.model;

import lombok.Getter;

@Getter
public enum AdditionalFeature {
    ADMIN("admin", "관리자 페이지"),
    PAYMENT("payment", "결제 시스템"),
    BOARD("board", "게시판"),
    SEARCH("search", "검색 기능"),
    CHAT("chat", "채팅"),
    PUSH("push", "푸시 알림"),
    ANALYTICS("analytics", "분석 도구"),
    SOCIAL("social", "소셜 로그인"),
    EMAIL("email", "이메일 발송"),
    FILE_UPLOAD("file_upload", "파일 업로드"),
    MAP("map", "지도 연동"),
    CALENDAR("calendar", "달력/일정");
    
    private final String code;
    private final String description;
    
    AdditionalFeature(String code, String description) {
        this.code = code;
        this.description = description;
    }
    
    public static AdditionalFeature fromCode(String code) {
        for (AdditionalFeature feature : AdditionalFeature.values()) {
            if (feature.code.equals(code)) {
                return feature;
            }
        }
        throw new IllegalArgumentException("Unknown additional feature code: " + code);
    }
    
    public static boolean isValidCode(String code) {
        try {
            fromCode(code);
            return true;
        } catch (IllegalArgumentException e) {
            return false;
        }
    }
}