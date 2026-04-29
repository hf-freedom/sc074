package com.charity.entity;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class BudgetItem {
    private String id;
    private String category;
    private String description;
    private BigDecimal amount;
    private BigDecimal usedAmount;
}
