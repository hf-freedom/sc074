package com.charity.store;

import com.charity.entity.*;
import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@Component
public class DataStore {
    private final Map<String, Project> projects = new ConcurrentHashMap<>();
    private final Map<String, Donation> donations = new ConcurrentHashMap<>();
    private final Map<String, Invoice> invoices = new ConcurrentHashMap<>();
    private final Map<String, GrantRequest> grantRequests = new ConcurrentHashMap<>();
    private final Map<String, Expense> expenses = new ConcurrentHashMap<>();
    private final Map<String, ProjectProgress> projectProgresses = new ConcurrentHashMap<>();
    private final Map<String, AuditAlert> auditAlerts = new ConcurrentHashMap<>();
    private final Map<String, Notification> notifications = new ConcurrentHashMap<>();
    private final Map<String, MonthlyReport> monthlyReports = new ConcurrentHashMap<>();

    private final AtomicInteger projectCounter = new AtomicInteger(1);
    private final AtomicInteger donationCounter = new AtomicInteger(1);
    private final AtomicInteger invoiceCounter = new AtomicInteger(1);
    private final AtomicInteger grantRequestCounter = new AtomicInteger(1);
    private final AtomicInteger expenseCounter = new AtomicInteger(1);
    private final AtomicInteger progressCounter = new AtomicInteger(1);
    private final AtomicInteger alertCounter = new AtomicInteger(1);
    private final AtomicInteger notificationCounter = new AtomicInteger(1);
    private final AtomicInteger reportCounter = new AtomicInteger(1);

    public String generateProjectId() {
        return "PRJ" + String.format("%06d", projectCounter.getAndIncrement());
    }

    public String generateDonationId() {
        return "DON" + String.format("%06d", donationCounter.getAndIncrement());
    }

    public String generateInvoiceId() {
        return "INV" + String.format("%06d", invoiceCounter.getAndIncrement());
    }

    public String generateGrantRequestId() {
        return "GRN" + String.format("%06d", grantRequestCounter.getAndIncrement());
    }

    public String generateExpenseId() {
        return "EXP" + String.format("%06d", expenseCounter.getAndIncrement());
    }

    public String generateProgressId() {
        return "PRG" + String.format("%06d", progressCounter.getAndIncrement());
    }

    public String generateAlertId() {
        return "ALT" + String.format("%06d", alertCounter.getAndIncrement());
    }

    public String generateNotificationId() {
        return "NOT" + String.format("%06d", notificationCounter.getAndIncrement());
    }

    public String generateReportId() {
        return "RPT" + String.format("%06d", reportCounter.getAndIncrement());
    }

    public Map<String, Project> getProjects() {
        return projects;
    }

    public Map<String, Donation> getDonations() {
        return donations;
    }

    public Map<String, Invoice> getInvoices() {
        return invoices;
    }

    public Map<String, GrantRequest> getGrantRequests() {
        return grantRequests;
    }

    public Map<String, Expense> getExpenses() {
        return expenses;
    }

    public Map<String, ProjectProgress> getProjectProgresses() {
        return projectProgresses;
    }

    public Map<String, AuditAlert> getAuditAlerts() {
        return auditAlerts;
    }

    public Map<String, Notification> getNotifications() {
        return notifications;
    }

    public Map<String, MonthlyReport> getMonthlyReports() {
        return monthlyReports;
    }
}
