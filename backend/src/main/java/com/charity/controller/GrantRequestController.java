package com.charity.controller;

import com.charity.common.Result;
import com.charity.entity.GrantRequest;
import com.charity.service.GrantRequestService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/grant-requests")
@CrossOrigin(origins = "*")
public class GrantRequestController {

    @Autowired
    private GrantRequestService grantRequestService;

    @GetMapping
    public Result<List<GrantRequest>> getAllGrantRequests() {
        return Result.success(grantRequestService.getAllGrantRequests());
    }

    @GetMapping("/{id}")
    public Result<GrantRequest> getGrantRequestById(@PathVariable String id) {
        GrantRequest request = grantRequestService.getGrantRequestById(id);
        if (request == null) {
            return Result.error("拨款申请不存在");
        }
        return Result.success(request);
    }

    @GetMapping("/project/{projectId}")
    public Result<List<GrantRequest>> getGrantRequestsByProjectId(@PathVariable String projectId) {
        return Result.success(grantRequestService.getGrantRequestsByProjectId(projectId));
    }

    @PostMapping
    public Result<GrantRequest> createGrantRequest(@RequestBody GrantRequest request) {
        try {
            GrantRequest created = grantRequestService.createGrantRequest(request);
            return Result.success(created);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/{id}/approve")
    public Result<GrantRequest> approveGrantRequest(@PathVariable String id, @RequestBody Map<String, String> params) {
        try {
            String processedBy = params.getOrDefault("processedBy", "系统管理员");
            GrantRequest updated = grantRequestService.approveGrantRequest(id, processedBy);
            return Result.success(updated);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/{id}/reject")
    public Result<GrantRequest> rejectGrantRequest(@PathVariable String id, @RequestBody Map<String, String> params) {
        try {
            String rejectReason = params.get("rejectReason");
            String processedBy = params.getOrDefault("processedBy", "系统管理员");
            GrantRequest updated = grantRequestService.rejectGrantRequest(id, rejectReason, processedBy);
            return Result.success(updated);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/{id}/execute")
    public Result<GrantRequest> executeGrantRequest(@PathVariable String id) {
        try {
            GrantRequest updated = grantRequestService.executeGrantRequest(id);
            return Result.success(updated);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }
}
