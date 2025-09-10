package com.cogrow.contract.model;

import lombok.Getter;

@Getter
public enum ProjectType {
    PUBLISHING("publishing", "퍼블리싱 (HTML/CSS/JS)"),
    WEBSITE("website", "웹사이트 (CMS 기반)"),
    WEBAPP("webapp", "웹앱 (React/Vue 등)"),
    SAAS("saas", "SaaS 플랫폼"),
    OTHER("other", "기타");
    
    private final String code;
    private final String description;
    
    ProjectType(String code, String description) {
        this.code = code;
        this.description = description;
    }
    
    public static ProjectType fromCode(String code) {
        for (ProjectType type : ProjectType.values()) {
            if (type.code.equals(code)) {
                return type;
            }
        }
        throw new IllegalArgumentException("Unknown project type code: " + code);
    }
}