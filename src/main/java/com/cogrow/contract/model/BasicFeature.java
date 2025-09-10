package com.cogrow.contract.model;

import lombok.Getter;

@Getter
public enum BasicFeature {
    RESPONSIVE("responsive", "반응형"),
    LOGIN("login", "로그인"),
    DATABASE("database", "데이터베이스"),
    API("api", "API 연동"),
    SEO("seo", "SEO 최적화"),
    SECURITY("security", "보안 강화");
    
    private final String code;
    private final String description;
    
    BasicFeature(String code, String description) {
        this.code = code;
        this.description = description;
    }
    
    public static BasicFeature fromCode(String code) {
        for (BasicFeature feature : BasicFeature.values()) {
            if (feature.code.equals(code)) {
                return feature;
            }
        }
        throw new IllegalArgumentException("Unknown basic feature code: " + code);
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