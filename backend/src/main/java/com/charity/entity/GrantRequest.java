package com.charity.entity;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
public class GrantRequest {
    private String id;
    private String projectId;
    private String projectName;
    private String milestoneId;
    private String milestoneName;
    private BigDecimal requestAmount;
    private String purpose;
    private String applicant;
    private LocalDateTime createdAt;
    private String status; // PENDING, APPROVED, REJECTED, EXECUTED
    private LocalDateTime processedAt;
    private String processedBy;
    private String rejectReason;
    private List<BudgetItemRequest> budgetItems = new ArrayList<>();
}
