package com.cogrow.contract.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "inquiry_features", 
       indexes = {
           @Index(name = "idx_inquiry_id", columnList = "inquiry_id"),
           @Index(name = "idx_feature_type", columnList = "featureType")
       },
       uniqueConstraints = {
           @UniqueConstraint(name = "unique_inquiry_feature", 
                           columnNames = {"inquiry_id", "featureType", "featureValue"})
       })
@Getter
@Setter
@NoArgsConstructor
public class InquiryFeature {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "inquiry_id", nullable = false)
    private ProjectInquiry inquiry;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private FeatureType featureType;
    
    @Column(nullable = false, length = 100)
    private String featureValue;
    
    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    // 생성자
    public InquiryFeature(ProjectInquiry inquiry, FeatureType featureType, String featureValue) {
        this.inquiry = inquiry;
        this.featureType = featureType;
        this.featureValue = featureValue;
    }
}