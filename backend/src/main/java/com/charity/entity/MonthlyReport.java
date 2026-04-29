package com.charity.entity;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
public class MonthlyReport {
    private String id;
    private String projectId;
    private String projectName;
    private int year;
    private int month;
    private BigDecimal beginningBalance;
    private BigDecimal totalIncome;
    private BigDecimal totalExpense;
    private BigDecimal endingBalance;
    private List<IncomeItem> incomeItems = new ArrayList<>();
    private List<ExpenseItem> expenseItems = new ArrayList<>();
    private LocalDateTime createdAt;
}
