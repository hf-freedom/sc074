package com.charity.service;

import com.charity.entity.Donation;
import com.charity.entity.Project;
import com.charity.entity.ProjectProgress;
import com.charity.store.DataStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ProjectProgressService {

    @Autowired
    private DataStore dataStore;

    @Autowired
    private ProjectService projectService;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private DonationService donationService;

    public List<ProjectProgress> getAllProgresses() {
        return new ArrayList<>(dataStore.getProjectProgresses().values());
    }

    public ProjectProgress getProgressById(String id) {
        return dataStore.getProjectProgresses().get(id);
    }

    public List<ProjectProgress> getProgressesByProjectId(String projectId) {
        return dataStore.getProjectProgresses().values().stream()
                .filter(p -> projectId.equals(p.getProjectId()))
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .collect(Collectors.toList());
    }

    public ProjectProgress createProgress(ProjectProgress progress) {
        Project project = projectService.getProjectById(progress.getProjectId());
        if (project == null) {
            throw new RuntimeException("项目不存在");
        }
        String id = dataStore.generateProgressId();
        progress.setId(id);
        progress.setProjectName(project.getName());
        progress.setCreatedAt(LocalDateTime.now());
        dataStore.getProjectProgresses().put(id, progress);
        notifyDonors(progress);
        return progress;
    }

    private void notifyDonors(ProjectProgress progress) {
        List<Donation> donations = donationService.getDonationsByProjectId(progress.getProjectId());
        for (Donation donation : donations) {
            if (donation.getDonorEmail() != null && !donation.getDonorEmail().isEmpty()) {
                notificationService.createNotification(
                    donation.getDonorEmail(),
                    donation.getDonorName(),
                    progress.getProjectId(),
                    progress.getProjectName(),
                    "项目进度更新: " + progress.getTitle(),
                    progress.getContent(),
                    "PROGRESS_UPDATE"
                );
            }
        }
    }
}
