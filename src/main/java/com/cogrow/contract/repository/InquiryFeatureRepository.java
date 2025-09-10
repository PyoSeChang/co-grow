package com.cogrow.contract.repository;

import com.cogrow.contract.model.FeatureType;
import com.cogrow.contract.model.InquiryFeature;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InquiryFeatureRepository extends JpaRepository<InquiryFeature, Long> {
    
    // 특정 문의의 기능들 조회
    List<InquiryFeature> findByInquiryIdOrderByFeatureType(Long inquiryId);
    
    // 특정 문의의 특정 타입 기능들 조회
    List<InquiryFeature> findByInquiryIdAndFeatureType(Long inquiryId, FeatureType featureType);
    
    // 기능별 통계
    @Query("SELECT if.featureValue, COUNT(if) FROM InquiryFeature if " +
           "WHERE if.featureType = :featureType " +
           "GROUP BY if.featureValue " +
           "ORDER BY COUNT(if) DESC")
    List<Object[]> countByFeatureValue(@Param("featureType") FeatureType featureType);
    
    // 가장 많이 선택된 기능들 (Top N)
    @Query("SELECT if.featureValue, COUNT(if) FROM InquiryFeature if " +
           "GROUP BY if.featureValue " +
           "ORDER BY COUNT(if) DESC")
    List<Object[]> findMostPopularFeatures();
}