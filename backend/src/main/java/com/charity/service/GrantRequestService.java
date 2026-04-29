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
public class GrantRequestService {

    @Autowired
    private DataStore dataStore;

    @Autowired
    private ProjectService projectService;

    @Autowired
    private ExpenseService expenseService;

    public List<GrantRequest> getAllGrantRequests() {
        return new ArrayList<>(dataStore.getGrantRequests().values());
    }

    public GrantRequest getGrantRequestById(String id) {
        return dataStore.getGrantRequests().get(id);
    }

    public List<GrantRequest> getGrantRequestsByProjectId(String projectId) {
        return dataStore.getGrantRequests().values().stream()
                .filter(g -> projectId.equals(g.getProjectId()))
                .collect(Collectors.toList());
    }

    public GrantRequest createGrantRequest(GrantRequest request) {
        Project project = projectService.getProjectById(request.getProjectId());
        if (project == null) {
            throw new RuntimeException("项目不存在");
        }
        if (!"ACTIVE".equals(project.getStatus())) {
            throw new RuntimeException("项目不活跃");
        }
        
        if (request.getMilestoneId() == null || request.getMilestoneId().trim().isEmpty()) {
            throw new RuntimeException("必须关联阶段目标不能为空，项目达到阶段目标后才允许申请拨款");
        }
        
        Milestone milestone = null;
        if (project.getMilestones() != null && !project.getMilestones().isEmpty()) {
            for (Milestone m : project.getMilestones()) {
                if (m.getId().equals(request.getMilestoneId())) {
                    milestone = m;
                    break;
                }
            }
        }
        
        if (milestone == null) {
            throw new RuntimeException("阶段目标不存在");
        }
        
        if (!milestone.isAchieved()) {
            throw new RuntimeException("阶段目标[" + milestone.getName() + "]未达成，无法申请拨款");
        }
        
        validateMilestoneAmount(project, milestone, request);
        
        request.setMilestoneName(milestone.getName());
        validateBudgetRequest(project, request);
        String id = dataStore.generateGrantRequestId();
        request.setId(id);
        request.setProjectName(project.getName());
        request.setStatus("PENDING");
        request.setCreatedAt(LocalDateTime.now());
        dataStore.getGrantRequests().put(id, request);
        return request;
    }

    private void validateMilestoneAmount(Project project, Milestone milestone, GrantRequest request) {
        BigDecimal milestoneAmount = milestone.getTargetAmount();
        if (milestoneAmount == null) {
            milestoneAmount = BigDecimal.ZERO;
        }
        
        BigDecimal usedAmount = BigDecimal.ZERO;
        List<GrantRequest> milestoneGrants = dataStore.getGrantRequests().values().stream()
                .filter(g -> request.getProjectId().equals(g.getProjectId()))
                .filter(g -> milestone.getId().equals(g.getMilestoneId()))
                .filter(g -> "APPROVED".equals(g.getStatus()) || "EXECUTED".equals(g.getStatus()))
                .collect(Collectors.toList());
        
        for (GrantRequest grant : milestoneGrants) {
            if (grant.getRequestAmount() != null) {
                usedAmount = usedAmount.add(grant.getRequestAmount());
            }
        }
        
        BigDecimal remainingAmount = milestoneAmount.subtract(usedAmount);
        
        if (request.getRequestAmount().compareTo(remainingAmount) > 0) {
            throw new RuntimeException(
                "阶段目标[" + milestone.getName() + "]额度不足。" +
                "阶段目标金额: " + milestoneAmount + 
                "，已拨款: " + usedAmount + 
                "，剩余: " + remainingAmount + 
                "，申请: " + request.getRequestAmount()
            );
        }
    }

    private void validateBudgetRequest(Project project, GrantRequest request) {
        if (request.getBudgetItems() != null && !request.getBudgetItems().isEmpty()) {
            if (project.getBudgetItems() == null || project.getBudgetItems().isEmpty()) {
                throw new RuntimeException("项目没有预算明细");
            }
            BigDecimal totalRequestAmount = BigDecimal.ZERO;
            for (BudgetItemRequest itemRequest : request.getBudgetItems()) {
                BudgetItem budgetItem = null;
                for (BudgetItem item : project.getBudgetItems()) {
                    if (item.getId().equals(itemRequest.getBudgetItemId())) {
                        budgetItem = item;
                        break;
                    }
                }
                if (budgetItem == null) {
                    throw new RuntimeException("预算项不存在: " + itemRequest.getBudgetItemId());
                }
                BigDecimal remaining = budgetItem.getAmount().subtract(budgetItem.getUsedAmount());
                if (itemRequest.getRequestAmount().compareTo(remaining) > 0) {
                    throw new RuntimeException("预算项余额不足: " + budgetItem.getCategory() + 
                        "，剩余: " + remaining + "，申请: " + itemRequest.getRequestAmount());
                }
                totalRequestAmount = totalRequestAmount.add(itemRequest.getRequestAmount());
            }
            if (totalRequestAmount.compareTo(request.getRequestAmount()) != 0) {
                throw new RuntimeException("预算明细金额合计与申请金额不一致");
            }
            BigDecimal availableFunds = projectService.getAvailableFunds(project.getId());
            if (totalRequestAmount.compareTo(availableFunds) > 0) {
                throw new RuntimeException("项目可用资金不足，可用: " + availableFunds + "，申请: " + totalRequestAmount);
            }
        } else {
            BigDecimal availableFunds = projectService.getAvailableFunds(project.getId());
            if (request.getRequestAmount().compareTo(availableFunds) > 0) {
                throw new RuntimeException("项目可用资金不足，可用: " + availableFunds + "，申请: " + request.getRequestAmount());
            }
        }
    }

    public GrantRequest approveGrantRequest(String id, String processedBy) {
        GrantRequest request = dataStore.getGrantRequests().get(id);
        if (request == null) {
            throw new RuntimeException("拨款申请不存在");
        }
        if (!"PENDING".equals(request.getStatus())) {
            throw new RuntimeException("申请状态不正确");
        }
        request.setStatus("APPROVED");
        request.setProcessedAt(LocalDateTime.now());
        request.setProcessedBy(processedBy);
        return request;
    }

    public GrantRequest rejectGrantRequest(String id, String rejectReason, String processedBy) {
        GrantRequest request = dataStore.getGrantRequests().get(id);
        if (request == null) {
            throw new RuntimeException("拨款申请不存在");
        }
        if (!"PENDING".equals(request.getStatus())) {
            throw new RuntimeException("申请状态不正确");
        }
        request.setStatus("REJECTED");
        request.setRejectReason(rejectReason);
        request.setProcessedAt(LocalDateTime.now());
        request.setProcessedBy(processedBy);
        return request;
    }

    public GrantRequest executeGrantRequest(String id) {
        GrantRequest request = dataStore.getGrantRequests().get(id);
        if (request == null) {
            throw new RuntimeException("拨款申请不存在");
        }
        if (!"APPROVED".equals(request.getStatus())) {
            throw new RuntimeException("只有已批准的申请才能执行");
        }
        Project project = projectService.getProjectById(request.getProjectId());
        if (project == null) {
            throw new RuntimeException("项目不存在");
        }
        
        if (request.getBudgetItems() != null && !request.getBudgetItems().isEmpty()) {
            for (BudgetItemRequest itemRequest : request.getBudgetItems()) {
                for (BudgetItem budgetItem : project.getBudgetItems()) {
                    if (budgetItem.getId().equals(itemRequest.getBudgetItemId())) {
                        budgetItem.setUsedAmount(budgetItem.getUsedAmount().add(itemRequest.getRequestAmount()));
                        break;
                    }
                }
            }
            for (BudgetItemRequest itemRequest : request.getBudgetItems()) {
                Expense expense = new Expense();
                expense.setProjectId(request.getProjectId());
                expense.setGrantRequestId(request.getId());
                expense.setBudgetItemId(itemRequest.getBudgetItemId());
                expense.setCategory(itemRequest.getCategory());
                expense.setDescription(itemRequest.getDescription());
                expense.setAmount(itemRequest.getRequestAmount());
                expense.setVoucherStatus("PENDING");
                expense.setVoucherDeadlineDays(7);
                expenseService.createExpense(expense);
            }
        } else {
            Expense expense = new Expense();
            expense.setProjectId(request.getProjectId());
            expense.setGrantRequestId(request.getId());
            expense.setBudgetItemId(null);
            expense.setCategory("拨款支出");
            expense.setDescription(request.getPurpose() != null ? request.getPurpose() : "项目拨款支出");
            expense.setAmount(request.getRequestAmount());
            expense.setVoucherStatus("PENDING");
            expense.setVoucherDeadlineDays(7);
            expenseService.createExpense(expense);
        }
        
        request.setStatus("EXECUTED");
        project.setUpdatedAt(LocalDateTime.now());
        return request;
    }
}
