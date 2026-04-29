package com.charity.entity;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class Invoice {
    private String id;
    private String donationId;
    private String donorName;
    private String donorEmail;
    private String donorPhone;
    private BigDecimal amount;
    private String invoiceType; // PERSONAL, ENTERPRISE
    private String invoiceTitle;
    private String taxNumber;
    private String address;
    private String phone;
    private String bankName;
    private String bankAccount;
    private String remark;
    private String status; // PENDING, APPROVED, REJECTED, ISSUED
    private LocalDateTime createdAt;
    private LocalDateTime processedAt;
    private String processedBy;
    private String rejectReason;
}
