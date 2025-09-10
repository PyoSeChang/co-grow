package com.cogrow.member.repository;

import com.cogrow.member.model.Member;
import com.cogrow.member.model.MemberRole;
import com.cogrow.member.model.MemberStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface MemberRepository extends JpaRepository<Member, Long> {
    
    Optional<Member> findByEmail(String email);
    
    boolean existsByEmail(String email);
    
    List<Member> findByRole(MemberRole role);
    
    List<Member> findByStatus(MemberStatus status);
    
    @Query("SELECT m FROM Member m WHERE m.role = :role AND m.status = :status")
    List<Member> findByRoleAndStatus(@Param("role") MemberRole role, @Param("status") MemberStatus status);
    
    @Query("SELECT m FROM Member m WHERE m.createdAt >= :fromDate ORDER BY m.createdAt DESC")
    List<Member> findRecentMembers(@Param("fromDate") LocalDateTime fromDate);
    
    @Query("SELECT COUNT(m) FROM Member m WHERE m.role = :role")
    long countByRole(@Param("role") MemberRole role);
}