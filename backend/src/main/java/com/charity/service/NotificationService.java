package com.charity.service;

import com.charity.entity.Notification;
import com.charity.store.DataStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class NotificationService {

    @Autowired
    private DataStore dataStore;

    public List<Notification> getAllNotifications() {
        return new ArrayList<>(dataStore.getNotifications().values());
    }

    public Notification getNotificationById(String id) {
        return dataStore.getNotifications().get(id);
    }

    public List<Notification> getNotificationsByDonorEmail(String email) {
        return dataStore.getNotifications().values().stream()
                .filter(n -> email.equals(n.getDonorEmail()))
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .collect(Collectors.toList());
    }

    public Notification createNotification(String donorEmail, String donorName, 
                                             String projectId, String projectName,
                                             String title, String content, String type) {
        Notification notification = new Notification();
        String id = dataStore.generateNotificationId();
        notification.setId(id);
        notification.setDonorEmail(donorEmail);
        notification.setDonorName(donorName);
        notification.setProjectId(projectId);
        notification.setProjectName(projectName);
        notification.setTitle(title);
        notification.setContent(content);
        notification.setType(type);
        notification.setCreatedAt(LocalDateTime.now());
        notification.setRead(false);
        dataStore.getNotifications().put(id, notification);
        return notification;
    }

    public Notification markAsRead(String id) {
        Notification notification = dataStore.getNotifications().get(id);
        if (notification != null) {
            notification.setRead(true);
        }
        return notification;
    }

    public void markAllAsRead(String donorEmail) {
        dataStore.getNotifications().values().stream()
                .filter(n -> donorEmail.equals(n.getDonorEmail()) && !n.isRead())
                .forEach(n -> n.setRead(true));
    }
}
