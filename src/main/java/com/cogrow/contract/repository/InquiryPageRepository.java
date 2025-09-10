package com.cogrow.contract.repository;

import com.cogrow.contract.model.InquiryPage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InquiryPageRepository extends JpaRepository<InquiryPage, Long> {
    
    // 특정 문의의 페이지들 조회 (순서별)
    List<InquiryPage> findByInquiryIdOrderByPageOrder(Long inquiryId);
    
    // 특정 문의의 페이지 개수
    long countByInquiryId(Long inquiryId);
}