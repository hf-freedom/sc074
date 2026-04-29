package com.charity.service;

import com.charity.entity.*;
import com.charity.store.DataStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ProjectService {

    @Autowired
    private DataStore dataStore;

    public List<Project> getAllProjects() {
        return new ArrayList<>(dataStore.getProjects().values());
    }

    public Project getProjectById(String id) {
        return dataStore.getProjects().get(id);
    }

    public Project createProject(Project project) {
        String id = dataStore.generateProjectId();
        project.setId(id);
        project.setCreatedAt(LocalDateTime.now());
        project.setUpdatedAt(LocalDateTime.now());
        project.setRaisedAmount(BigDecimal.ZERO);
        if (project.getBudgetItems() == null) {
            project.setBudgetItems(new ArrayList<>());
        }
        if (project.getMilestones() == null) {
            project.setMilestones(new ArrayList<>());
        }
        project.setCurrentMilestoneIndex(0);
        dataStore.getProjects().put(id, project);
        return project;
    }

    public Project updateProject(String id, Project updatedProject) {
        Project existing = dataStore.getProjects().get(id);
        if (existing == null) {
            return null;
        }
        if (updatedProject.getName() != null) {
            existing.setName(updatedProject.getName());
        }
        if (updatedProject.getDescription() != null) {
            existing.setDescription(updatedProject.getDescription());
        }
        if (updatedProject.getTargetAmount() != null) {
            existing.setTargetAmount(updatedProject.getTargetAmount());
        }
        if (updatedProject.getStatus() != null) {
            existing.setStatus(updatedProject.getStatus());
        }
        if (updatedProject.getExpectedEndDate() != null) {
            existing.setExpectedEndDate(updatedProject.getExpectedEndDate());
        }
        if (updatedProject.getBudgetItems() != null) {
            existing.setBudgetItems(updatedProject.getBudgetItems());
        }
        if (updatedProject.getMilestones() != null) {
            existing.setMilestones(updatedProject.getMilestones());
        }
        existing.setUpdatedAt(LocalDateTime.now());
        return existing;
    }

    public boolean cancelProject(String id, String reason) {
        Project project = dataStore.getProjects().get(id);
        if (project == null) {
            return false;
        }
        project.setStatus("CANCELLED");
        project.setUpdatedAt(LocalDateTime.now());
        return true;
    }

    public boolean updateRaisedAmount(String projectId, BigDecimal amount) {
        Project project = dataStore.getProjects().get(projectId);
        if (project == null) {
            return false;
        }
        project.setRaisedAmount(project.getRaisedAmount().add(amount));
        project.setUpdatedAt(LocalDateTime.now());
        checkMilestones(project);
        return true;
    }

    private void checkMilestones(Project project) {
        List<Milestone> milestones = project.getMilestones();
        if (milestones == null || milestones.isEmpty()) {
            return;
        }
        for (int i = project.getCurrentMilestoneIndex(); i < milestones.size(); i++) {
            Milestone milestone = milestones.get(i);
            if (!milestone.isAchieved() && 
                project.getRaisedAmount().compareTo(milestone.getTargetAmount()) >= 0) {
                milestone.setAchieved(true);
                milestone.setAchievedAt(LocalDateTime.now());
                project.setCurrentMilestoneIndex(i + 1);
            }
        }
    }

    public List<Project> getActiveProjects() {
        return dataStore.getProjects().values().stream()
                .filter(p -> "ACTIVE".equals(p.getStatus()))
                .collect(Collectors.toList());
    }

    public BigDecimal getAvailableFunds(String projectId) {
        Project project = dataStore.getProjects().get(projectId);
        if (project == null) {
            return BigDecimal.ZERO;
        }
        BigDecimal totalBudgetUsed = project.getBudgetItems().stream()
                .map(BudgetItem::getUsedAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        return project.getRaisedAmount().subtract(totalBudgetUsed);
    }
}
