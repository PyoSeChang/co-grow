package com.cogrow.contract.model;

import lombok.Getter;

@Getter
public enum FeatureType {
    BASIC("basic", "기본 기능"),
    ADDITIONAL("additional", "부가 기능"),
    CUSTOM("custom", "커스텀 기능");
    
    private final String code;
    private final String description;
    
    FeatureType(String code, String description) {
        this.code = code;
        this.description = description;
    }
    
    public static FeatureType fromCode(String code) {
        for (FeatureType type : FeatureType.values()) {
            if (type.code.equals(code)) {
                return type;
            }
        }
        throw new IllegalArgumentException("Unknown feature type code: " + code);
    }
}