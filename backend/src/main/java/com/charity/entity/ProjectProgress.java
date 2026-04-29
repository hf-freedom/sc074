package com.charity.entity;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ProjectProgress {
    private String id;
    private String projectId;
    private String projectName;
    private String title;
    private String content;
    private String imageUrl;
    private int progressPercentage;
    private String createdBy;
    private LocalDateTime createdAt;
}
