package com.charity.controller;

import com.charity.common.Result;
import com.charity.entity.Expense;
import com.charity.service.ExpenseService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/expenses")
@CrossOrigin(origins = "*")
public class ExpenseController {

    @Autowired
    private ExpenseService expenseService;

    @GetMapping
    public Result<List<Expense>> getAllExpenses() {
        return Result.success(expenseService.getAllExpenses());
    }

    @GetMapping("/{id}")
    public Result<Expense> getExpenseById(@PathVariable String id) {
        Expense expense = expenseService.getExpenseById(id);
        if (expense == null) {
            return Result.error("支出记录不存在");
        }
        return Result.success(expense);
    }

    @GetMapping("/project/{projectId}")
    public Result<List<Expense>> getExpensesByProjectId(@PathVariable String projectId) {
        return Result.success(expenseService.getExpensesByProjectId(projectId));
    }

    @GetMapping("/status/{status}")
    public Result<List<Expense>> getExpensesByStatus(@PathVariable String status) {
        return Result.success(expenseService.getExpensesByStatus(status));
    }

    @GetMapping("/overdue")
    public Result<List<Expense>> getOverdueExpenses() {
        return Result.success(expenseService.getOverdueExpenses());
    }

    @PostMapping("/{id}/upload-voucher")
    public Result<Expense> uploadVoucher(@PathVariable String id, @RequestBody Map<String, String> params) {
        try {
            String voucherUrl = params.get("voucherUrl");
            Expense updated = expenseService.uploadVoucher(id, voucherUrl);
            return Result.success(updated);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/{id}/audit")
    public Result<Expense> auditVoucher(@PathVariable String id, @RequestBody Map<String, String> params) {
        try {
            String status = params.get("status");
            String comment = params.get("comment");
            String auditor = params.getOrDefault("auditor", "系统管理员");
            Expense updated = expenseService.auditVoucher(id, status, comment, auditor);
            return Result.success(updated);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }
}
