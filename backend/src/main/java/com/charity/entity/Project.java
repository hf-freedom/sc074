package com.charity.entity;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
public class Project {
    private String id;
    private String name;
    private String description;
    private BigDecimal targetAmount;
    private BigDecimal raisedAmount;
    private String status; // DRAFT, ACTIVE, PAUSED, COMPLETED, CANCELLED
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime expectedEndDate;
    private List<BudgetItem> budgetItems = new ArrayList<>();
    private List<Milestone> milestones = new ArrayList<>();
    private int currentMilestoneIndex;
}
