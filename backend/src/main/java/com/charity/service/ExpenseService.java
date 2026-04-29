package com.charity.service;

import com.charity.entity.Expense;
import com.charity.store.DataStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ExpenseService {

    @Autowired
    private DataStore dataStore;

    public List<Expense> getAllExpenses() {
        return new ArrayList<>(dataStore.getExpenses().values());
    }

    public Expense getExpenseById(String id) {
        return dataStore.getExpenses().get(id);
    }

    public List<Expense> getExpensesByProjectId(String projectId) {
        return dataStore.getExpenses().values().stream()
                .filter(e -> projectId.equals(e.getProjectId()))
                .collect(Collectors.toList());
    }

    public List<Expense> getExpensesByStatus(String status) {
        return dataStore.getExpenses().values().stream()
                .filter(e -> status.equals(e.getVoucherStatus()))
                .collect(Collectors.toList());
    }

    public Expense createExpense(Expense expense) {
        String id = dataStore.generateExpenseId();
        expense.setId(id);
        expense.setCreatedAt(LocalDateTime.now());
        dataStore.getExpenses().put(id, expense);
        return expense;
    }

    public Expense uploadVoucher(String expenseId, String voucherUrl) {
        Expense expense = dataStore.getExpenses().get(expenseId);
        if (expense == null) {
            throw new RuntimeException("支出记录不存在");
        }
        if ("UPLOADED".equals(expense.getVoucherStatus())) {
            throw new RuntimeException("凭证已上传");
        }
        expense.setVoucherStatus("UPLOADED");
        expense.setVoucherUrl(voucherUrl);
        expense.setVoucherUploadedAt(LocalDateTime.now());
        return expense;
    }

    public Expense auditVoucher(String expenseId, String status, String comment, String auditor) {
        Expense expense = dataStore.getExpenses().get(expenseId);
        if (expense == null) {
            throw new RuntimeException("支出记录不存在");
        }
        if (!"UPLOADED".equals(expense.getVoucherStatus())) {
            throw new RuntimeException("凭证尚未上传");
        }
        if (!"APPROVED".equals(status) && !"REJECTED".equals(status)) {
            throw new RuntimeException("无效的审核状态");
        }
        expense.setVoucherStatus(status);
        expense.setAuditComment(comment);
        expense.setAuditor(auditor);
        expense.setAuditedAt(LocalDateTime.now());
        return expense;
    }

    public List<Expense> getOverdueExpenses() {
        LocalDateTime now = LocalDateTime.now();
        return dataStore.getExpenses().values().stream()
                .filter(e -> "PENDING".equals(e.getVoucherStatus()))
                .filter(e -> {
                    LocalDateTime deadline = e.getCreatedAt().plusDays(e.getVoucherDeadlineDays());
                    return now.isAfter(deadline);
                })
                .collect(Collectors.toList());
    }
}
