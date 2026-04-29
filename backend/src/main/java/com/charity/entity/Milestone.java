package com.charity.entity;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class Milestone {
    private String id;
    private String name;
    private String description;
    private BigDecimal targetAmount;
    private LocalDateTime targetDate;
    private boolean achieved;
    private LocalDateTime achievedAt;
}
