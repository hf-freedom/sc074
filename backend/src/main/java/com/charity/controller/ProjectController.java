package com.charity.controller;

import com.charity.common.Result;
import com.charity.entity.Project;
import com.charity.service.ProjectService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/projects")
@CrossOrigin(origins = "*")
public class ProjectController {

    @Autowired
    private ProjectService projectService;

    @GetMapping
    public Result<List<Project>> getAllProjects() {
        return Result.success(projectService.getAllProjects());
    }

    @GetMapping("/active")
    public Result<List<Project>> getActiveProjects() {
        return Result.success(projectService.getActiveProjects());
    }

    @GetMapping("/{id}")
    public Result<Project> getProjectById(@PathVariable String id) {
        Project project = projectService.getProjectById(id);
        if (project == null) {
            return Result.error("项目不存在");
        }
        return Result.success(project);
    }

    @PostMapping
    public Result<Project> createProject(@RequestBody Project project) {
        try {
            Project created = projectService.createProject(project);
            return Result.success(created);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public Result<Project> updateProject(@PathVariable String id, @RequestBody Project project) {
        try {
            Project updated = projectService.updateProject(id, project);
            if (updated == null) {
                return Result.error("项目不存在");
            }
            return Result.success(updated);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/{id}/cancel")
    public Result<Void> cancelProject(@PathVariable String id, @RequestBody Map<String, String> params) {
        try {
            String reason = params.get("reason");
            boolean success = projectService.cancelProject(id, reason);
            if (!success) {
                return Result.error("项目不存在");
            }
            return Result.success();
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @GetMapping("/{id}/available-funds")
    public Result<BigDecimal> getAvailableFunds(@PathVariable String id) {
        return Result.success(projectService.getAvailableFunds(id));
    }
}
