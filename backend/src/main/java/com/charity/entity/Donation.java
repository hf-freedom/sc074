package com.charity.entity;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class Donation {
    private String id;
    private String donorName;
    private String donorEmail;
    private String donorPhone;
    private String projectId;
    private String projectName;
    private BigDecimal amount;
    private String paymentMethod; // WECHAT, ALIPAY, BANK_TRANSFER
    private String status; // PENDING, SUCCESS, FAILED, REFUNDED
    private LocalDateTime createdAt;
    private LocalDateTime paidAt;
    private String remark;
    private boolean invoiceRequested;
}
