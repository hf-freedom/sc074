package com.charity.service;

import com.charity.entity.AuditAlert;
import com.charity.entity.Expense;
import com.charity.entity.Project;
import com.charity.store.DataStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AuditAlertService {

    @Autowired
    private DataStore dataStore;

    @Autowired
    private ExpenseService expenseService;

    @Autowired
    private ProjectService projectService;

    public List<AuditAlert> getAllAlerts() {
        return new ArrayList<>(dataStore.getAuditAlerts().values());
    }

    public AuditAlert getAlertById(String id) {
        return dataStore.getAuditAlerts().get(id);
    }

    public List<AuditAlert> getPendingAlerts() {
        return dataStore.getAuditAlerts().values().stream()
                .filter(a -> "PENDING".equals(a.getStatus()))
                .collect(Collectors.toList());
    }

    public void generateOverdueVoucherAlerts() {
        List<Expense> overdueExpenses = expenseService.getOverdueExpenses();
        for (Expense expense : overdueExpenses) {
            boolean exists = dataStore.getAuditAlerts().values().stream()
                    .anyMatch(a -> "VOUCHER_OVERDUE".equals(a.getAlertType()) 
                        && expense.getId().equals(a.getExpenseId())
                        && "PENDING".equals(a.getStatus()));
            if (!exists) {
                createAlert(expense);
            }
        }
    }

    private void createAlert(Expense expense) {
        Project project = projectService.getProjectById(expense.getProjectId());
        String projectName = project != null ? project.getName() : "未知项目";
        
        AuditAlert alert = new AuditAlert();
        String id = dataStore.generateAlertId();
        alert.setId(id);
        alert.setExpenseId(expense.getId());
        alert.setProjectId(expense.getProjectId());
        alert.setProjectName(projectName);
        alert.setCategory(expense.getCategory());
        alert.setDescription(expense.getDescription());
        alert.setAlertType("VOUCHER_OVERDUE");
        alert.setAlertLevel("MEDIUM");
        alert.setMessage("支出记录 [" + expense.getDescription() + "] 凭证上传已逾期，金额: " + expense.getAmount());
        alert.setCreatedAt(LocalDateTime.now());
        alert.setStatus("PENDING");
        dataStore.getAuditAlerts().put(id, alert);
    }

    public AuditAlert resolveAlert(String id, String resolution, String resolvedBy) {
        AuditAlert alert = dataStore.getAuditAlerts().get(id);
        if (alert == null) {
            throw new RuntimeException("预警记录不存在");
        }
        if (!"PENDING".equals(alert.getStatus())) {
            throw new RuntimeException("预警状态不正确");
        }
        alert.setStatus("RESOLVED");
        alert.setResolvedAt(LocalDateTime.now());
        alert.setResolvedBy(resolvedBy);
        alert.setResolution(resolution);
        return alert;
    }

    public AuditAlert dismissAlert(String id, String reason, String dismissedBy) {
        AuditAlert alert = dataStore.getAuditAlerts().get(id);
        if (alert == null) {
            throw new RuntimeException("预警记录不存在");
        }
        if (!"PENDING".equals(alert.getStatus())) {
            throw new RuntimeException("预警状态不正确");
        }
        alert.setStatus("DISMISSED");
        alert.setResolvedAt(LocalDateTime.now());
        alert.setResolvedBy(dismissedBy);
        alert.setResolution("忽略预警: " + reason);
        return alert;
    }
}
