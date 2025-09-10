package com.cogrow.contract.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "inquiry_pages", indexes = {
    @Index(name = "idx_inquiry_id", columnList = "inquiry_id"),
    @Index(name = "idx_page_order", columnList = "pageOrder")
})
@Getter
@Setter
@NoArgsConstructor
public class InquiryPage {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "inquiry_id", nullable = false)
    private ProjectInquiry inquiry;
    
    @Column(nullable = false, length = 200)
    private String pageName;
    
    @Column(columnDefinition = "TEXT")
    private String pageDescription;
    
    @Column(nullable = false)
    private Integer pageOrder = 0;
    
    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    // 생성자
    public InquiryPage(ProjectInquiry inquiry, String pageName, String pageDescription, Integer pageOrder) {
        this.inquiry = inquiry;
        this.pageName = pageName;
        this.pageDescription = pageDescription;
        this.pageOrder = pageOrder;
    }
}