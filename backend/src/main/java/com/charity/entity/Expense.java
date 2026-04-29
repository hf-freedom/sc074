package com.charity.entity;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class Expense {
    private String id;
    private String projectId;
    private String grantRequestId;
    private String budgetItemId;
    private String category;
    private String description;
    private BigDecimal amount;
    private LocalDateTime createdAt;
    private String voucherStatus; // PENDING, UPLOADED, REJECTED
    private String voucherUrl;
    private LocalDateTime voucherUploadedAt;
    private int voucherDeadlineDays; // 凭证上传期限（天）
    private String auditor;
    private LocalDateTime auditedAt;
    private String auditComment;
}
