package com.charity.entity;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class ExpenseItem {
    private String id;
    private String expenseId;
    private String category;
    private String description;
    private BigDecimal amount;
    private LocalDateTime date;
}
