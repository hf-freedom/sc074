package com.charity.service;

import com.charity.entity.*;
import com.charity.store.DataStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class MonthlyReportService {

    @Autowired
    private DataStore dataStore;

    @Autowired
    private ProjectService projectService;

    @Autowired
    private DonationService donationService;

    @Autowired
    private ExpenseService expenseService;

    public List<MonthlyReport> getAllReports() {
        return new ArrayList<>(dataStore.getMonthlyReports().values());
    }

    public MonthlyReport getReportById(String id) {
        return dataStore.getMonthlyReports().get(id);
    }

    public List<MonthlyReport> getReportsByProjectId(String projectId) {
        return dataStore.getMonthlyReports().values().stream()
                .filter(r -> projectId.equals(r.getProjectId()))
                .sorted((a, b) -> {
                    if (a.getYear() != b.getYear()) {
                        return b.getYear() - a.getYear();
                    }
                    return b.getMonth() - a.getMonth();
                })
                .collect(Collectors.toList());
    }

    public MonthlyReport generateReport(String projectId, int year, int month) {
        Project project = projectService.getProjectById(projectId);
        if (project == null) {
            throw new RuntimeException("项目不存在");
        }
        MonthlyReport existing = dataStore.getMonthlyReports().values().stream()
                .filter(r -> projectId.equals(r.getProjectId()) 
                    && r.getYear() == year 
                    && r.getMonth() == month)
                .findFirst().orElse(null);
        if (existing != null) {
            return existing;
        }
        YearMonth yearMonth = YearMonth.of(year, month);
        LocalDateTime startDate = yearMonth.atDay(1).atStartOfDay();
        LocalDateTime endDate = yearMonth.atEndOfMonth().atTime(23, 59, 59);
        List<Donation> donations = donationService.getDonationsByProjectId(projectId).stream()
                .filter(d -> "SUCCESS".equals(d.getStatus()))
                .filter(d -> d.getPaidAt() != null)
                .filter(d -> !d.getPaidAt().isBefore(startDate) && !d.getPaidAt().isAfter(endDate))
                .collect(Collectors.toList());
        List<Expense> expenses = expenseService.getExpensesByProjectId(projectId).stream()
                .filter(e -> !e.getCreatedAt().isBefore(startDate) && !e.getCreatedAt().isAfter(endDate))
                .collect(Collectors.toList());
        BigDecimal totalIncome = donations.stream()
                .map(Donation::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalExpense = expenses.stream()
                .map(Expense::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        List<IncomeItem> incomeItems = donations.stream()
                .map(d -> {
                    IncomeItem item = new IncomeItem();
                    item.setId(d.getId());
                    item.setDonationId(d.getId());
                    item.setDonorName(d.getDonorName());
                    item.setAmount(d.getAmount());
                    item.setDate(d.getPaidAt());
                    return item;
                })
                .collect(Collectors.toList());
        List<ExpenseItem> expenseItems = expenses.stream()
                .map(e -> {
                    ExpenseItem item = new ExpenseItem();
                    item.setId(e.getId());
                    item.setExpenseId(e.getId());
                    item.setCategory(e.getCategory());
                    item.setDescription(e.getDescription());
                    item.setAmount(e.getAmount());
                    item.setDate(e.getCreatedAt());
                    return item;
                })
                .collect(Collectors.toList());
        MonthlyReport report = new MonthlyReport();
        String id = dataStore.generateReportId();
        report.setId(id);
        report.setProjectId(projectId);
        report.setProjectName(project.getName());
        report.setYear(year);
        report.setMonth(month);
        report.setBeginningBalance(BigDecimal.ZERO);
        report.setTotalIncome(totalIncome);
        report.setTotalExpense(totalExpense);
        report.setEndingBalance(totalIncome.subtract(totalExpense));
        report.setIncomeItems(incomeItems);
        report.setExpenseItems(expenseItems);
        report.setCreatedAt(LocalDateTime.now());
        dataStore.getMonthlyReports().put(id, report);
        return report;
    }
}
