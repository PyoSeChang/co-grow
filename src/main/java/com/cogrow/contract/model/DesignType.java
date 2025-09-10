package com.cogrow.contract.model;

import lombok.Getter;

@Getter
public enum DesignType {
    HAS_DESIGN("has_design", "디자인 시안 있음"),
    NEED_DESIGN("need_design", "디자인부터 필요");
    
    private final String code;
    private final String description;
    
    DesignType(String code, String description) {
        this.code = code;
        this.description = description;
    }
    
    public static DesignType fromCode(String code) {
        for (DesignType type : DesignType.values()) {
            if (type.code.equals(code)) {
                return type;
            }
        }
        throw new IllegalArgumentException("Unknown design type code: " + code);
    }
}