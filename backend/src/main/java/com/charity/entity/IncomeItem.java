package com.charity.entity;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class IncomeItem {
    private String id;
    private String donorName;
    private String donationId;
    private BigDecimal amount;
    private LocalDateTime date;
}
