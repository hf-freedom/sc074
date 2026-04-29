package com.charity.entity;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class Notification {
    private String id;
    private String donorEmail;
    private String donorName;
    private String projectId;
    private String projectName;
    private String title;
    private String content;
    private String type; // PROGRESS_UPDATE, DONATION_SUCCESS, INVOICE_STATUS
    private LocalDateTime createdAt;
    private boolean read;
}
