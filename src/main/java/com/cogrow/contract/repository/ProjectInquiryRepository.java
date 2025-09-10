package com.cogrow.contract.repository;

import com.cogrow.contract.model.InquiryStatus;
import com.cogrow.contract.model.ProjectInquiry;
import com.cogrow.contract.model.ProjectType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface ProjectInquiryRepository extends JpaRepository<ProjectInquiry, Long> {
    
    // 상태별 조회
    List<ProjectInquiry> findByStatusOrderByCreatedAtDesc(InquiryStatus status);
    
    // 프로젝트 타입별 조회
    List<ProjectInquiry> findByProjectTypeOrderByCreatedAtDesc(ProjectType projectType);
    
    // 기간별 조회
    List<ProjectInquiry> findByCreatedAtBetweenOrderByCreatedAtDesc(LocalDateTime startDate, LocalDateTime endDate);
    
    // 페이징 조회 (최신순)
    Page<ProjectInquiry> findAllByOrderByCreatedAtDesc(Pageable pageable);
    
    // 상태별 페이징 조회
    Page<ProjectInquiry> findByStatusOrderByCreatedAtDesc(InquiryStatus status, Pageable pageable);
    
    // 연락처로 조회 (중복 문의 확인용)
    List<ProjectInquiry> findByContactOrderByCreatedAtDesc(String contact);
    
    // ID로 상세 조회 (연관 엔티티 포함)
    @Query("SELECT pi FROM ProjectInquiry pi " +
           "LEFT JOIN FETCH pi.features " +
           "LEFT JOIN FETCH pi.pages " +
           "WHERE pi.id = :id")
    Optional<ProjectInquiry> findByIdWithDetails(@Param("id") Long id);
    
    // 통계용 쿼리 - 상태별 개수
    @Query("SELECT pi.status, COUNT(pi) FROM ProjectInquiry pi GROUP BY pi.status")
    List<Object[]> countByStatus();
    
    // 통계용 쿼리 - 프로젝트 타입별 개수
    @Query("SELECT pi.projectType, COUNT(pi) FROM ProjectInquiry pi GROUP BY pi.projectType")
    List<Object[]> countByProjectType();
    
    // 최근 N개 문의 조회
    List<ProjectInquiry> findTop10ByOrderByCreatedAtDesc();
    
    // 전체 페이징 조회 (ID만 먼저 조회)
    @Query("SELECT pi.id FROM ProjectInquiry pi ORDER BY pi.createdAt DESC")
    Page<Long> findAllIdsOrderByCreatedAtDesc(Pageable pageable);
    
    // 상태별 페이징 조회 (ID만 먼저 조회)
    @Query("SELECT pi.id FROM ProjectInquiry pi WHERE pi.status = :status ORDER BY pi.createdAt DESC")
    Page<Long> findIdsByStatusOrderByCreatedAtDesc(@Param("status") InquiryStatus status, Pageable pageable);
    
    // ID 리스트로 기본 조회
    @Query("SELECT pi FROM ProjectInquiry pi " +
           "WHERE pi.id IN :ids " +
           "ORDER BY pi.createdAt DESC")
    List<ProjectInquiry> findByIds(@Param("ids") List<Long> ids);
    
    // Features와 함께 조회
    @Query("SELECT DISTINCT pi FROM ProjectInquiry pi " +
           "LEFT JOIN FETCH pi.features " +
           "WHERE pi.id IN :ids")
    List<ProjectInquiry> findByIdsWithFeatures(@Param("ids") List<Long> ids);
    
    // Pages와 함께 조회  
    @Query("SELECT DISTINCT pi FROM ProjectInquiry pi " +
           "LEFT JOIN FETCH pi.pages " +
           "WHERE pi.id IN :ids")
    List<ProjectInquiry> findByIdsWithPages(@Param("ids") List<Long> ids);
}