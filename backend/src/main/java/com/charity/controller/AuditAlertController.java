package com.charity.controller;

import com.charity.common.Result;
import com.charity.entity.AuditAlert;
import com.charity.service.AuditAlertService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/audit-alerts")
@CrossOrigin(origins = "*")
public class AuditAlertController {

    @Autowired
    private AuditAlertService auditAlertService;

    @GetMapping
    public Result<List<AuditAlert>> getAllAlerts() {
        return Result.success(auditAlertService.getAllAlerts());
    }

    @GetMapping("/pending")
    public Result<List<AuditAlert>> getPendingAlerts() {
        return Result.success(auditAlertService.getPendingAlerts());
    }

    @GetMapping("/{id}")
    public Result<AuditAlert> getAlertById(@PathVariable String id) {
        AuditAlert alert = auditAlertService.getAlertById(id);
        if (alert == null) {
            return Result.error("预警记录不存在");
        }
        return Result.success(alert);
    }

    @PostMapping("/check-overdue")
    public Result<Void> generateOverdueVoucherAlerts() {
        auditAlertService.generateOverdueVoucherAlerts();
        return Result.success();
    }

    @PostMapping("/{id}/resolve")
    public Result<AuditAlert> resolveAlert(@PathVariable String id, @RequestBody Map<String, String> params) {
        try {
            String resolution = params.get("resolution");
            String resolvedBy = params.getOrDefault("resolvedBy", "系统管理员");
            AuditAlert updated = auditAlertService.resolveAlert(id, resolution, resolvedBy);
            return Result.success(updated);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/{id}/dismiss")
    public Result<AuditAlert> dismissAlert(@PathVariable String id, @RequestBody Map<String, String> params) {
        try {
            String reason = params.get("reason");
            String dismissedBy = params.getOrDefault("dismissedBy", "系统管理员");
            AuditAlert updated = auditAlertService.dismissAlert(id, reason, dismissedBy);
            return Result.success(updated);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }
}
