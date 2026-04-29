package com.charity.controller;

import com.charity.common.Result;
import com.charity.entity.Notification;
import com.charity.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "*")
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

    @GetMapping
    public Result<List<Notification>> getAllNotifications() {
        return Result.success(notificationService.getAllNotifications());
    }

    @GetMapping("/{id}")
    public Result<Notification> getNotificationById(@PathVariable String id) {
        Notification notification = notificationService.getNotificationById(id);
        if (notification == null) {
            return Result.error("通知不存在");
        }
        return Result.success(notification);
    }

    @GetMapping("/donor/{email}")
    public Result<List<Notification>> getNotificationsByDonorEmail(@PathVariable String email) {
        return Result.success(notificationService.getNotificationsByDonorEmail(email));
    }

    @PostMapping
    public Result<Notification> createNotification(@RequestBody Map<String, String> params) {
        try {
            String donorEmail = params.get("donorEmail");
            String donorName = params.get("donorName");
            String projectId = params.get("projectId");
            String projectName = params.get("projectName");
            String title = params.get("title");
            String content = params.get("content");
            String type = params.get("type");
            Notification created = notificationService.createNotification(
                donorEmail, donorName, projectId, projectName, title, content, type
            );
            return Result.success(created);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/{id}/read")
    public Result<Notification> markAsRead(@PathVariable String id) {
        Notification updated = notificationService.markAsRead(id);
        if (updated == null) {
            return Result.error("通知不存在");
        }
        return Result.success(updated);
    }

    @PostMapping("/donor/{email}/read-all")
    public Result<Void> markAllAsRead(@PathVariable String email) {
        notificationService.markAllAsRead(email);
        return Result.success();
    }
}
