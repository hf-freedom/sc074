package com.charity.controller;

import com.charity.common.Result;
import com.charity.entity.MonthlyReport;
import com.charity.service.MonthlyReportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = "*")
public class MonthlyReportController {

    @Autowired
    private MonthlyReportService reportService;

    @GetMapping
    public Result<List<MonthlyReport>> getAllReports() {
        return Result.success(reportService.getAllReports());
    }

    @GetMapping("/{id}")
    public Result<MonthlyReport> getReportById(@PathVariable String id) {
        MonthlyReport report = reportService.getReportById(id);
        if (report == null) {
            return Result.error("报表不存在");
        }
        return Result.success(report);
    }

    @GetMapping("/project/{projectId}")
    public Result<List<MonthlyReport>> getReportsByProjectId(@PathVariable String projectId) {
        return Result.success(reportService.getReportsByProjectId(projectId));
    }

    @PostMapping("/generate")
    public Result<MonthlyReport> generateReport(@RequestBody Map<String, Object> params) {
        try {
            String projectId = (String) params.get("projectId");
            int year = ((Number) params.get("year")).intValue();
            int month = ((Number) params.get("month")).intValue();
            MonthlyReport report = reportService.generateReport(projectId, year, month);
            return Result.success(report);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }
}
