package com.charity.entity;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class AuditAlert {
    private String id;
    private String expenseId;
    private String projectId;
    private String projectName;
    private String category;
    private String description;
    private String alertType; // VOUCHER_OVERDUE, BUDGET_EXCEEDED, IRREGULAR_EXPENSE
    private String alertLevel; // LOW, MEDIUM, HIGH
    private String message;
    private LocalDateTime createdAt;
    private String status; // PENDING, RESOLVED, DISMISSED
    private LocalDateTime resolvedAt;
    private String resolvedBy;
    private String resolution;
}
