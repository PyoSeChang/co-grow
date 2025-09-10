package com.cogrow.member.dto;

import com.cogrow.member.model.Member;
import com.cogrow.member.model.MemberRole;
import com.cogrow.member.model.MemberStatus;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class MemberResponse {
    
    private Long id;
    private String email;
    private String name;
    private String role;
    private String status;
    private String phone;
    private String company;
    private LocalDateTime createdAt;
    private LocalDateTime lastLoginAt;
    
    public static MemberResponse from(Member member) {
        MemberResponse response = new MemberResponse();
        response.setId(member.getId());
        response.setEmail(member.getEmail());
        response.setName(member.getName());
        response.setRole(member.getRole().getCode());
        response.setStatus(member.getStatus().getCode());
        response.setPhone(member.getPhone());
        response.setCompany(member.getCompany());
        response.setCreatedAt(member.getCreatedAt());
        response.setLastLoginAt(member.getLastLoginAt());
        return response;
    }
}