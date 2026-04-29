package com.charity.entity;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class BudgetItemRequest {
    private String budgetItemId;
    private String category;
    private String description;
    private BigDecimal requestAmount;
}
