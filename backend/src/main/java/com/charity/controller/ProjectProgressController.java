package com.charity.controller;

import com.charity.common.Result;
import com.charity.entity.ProjectProgress;
import com.charity.service.ProjectProgressService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/progress")
@CrossOrigin(origins = "*")
public class ProjectProgressController {

    @Autowired
    private ProjectProgressService progressService;

    @GetMapping
    public Result<List<ProjectProgress>> getAllProgresses() {
        return Result.success(progressService.getAllProgresses());
    }

    @GetMapping("/{id}")
    public Result<ProjectProgress> getProgressById(@PathVariable String id) {
        ProjectProgress progress = progressService.getProgressById(id);
        if (progress == null) {
            return Result.error("进度记录不存在");
        }
        return Result.success(progress);
    }

    @GetMapping("/project/{projectId}")
    public Result<List<ProjectProgress>> getProgressesByProjectId(@PathVariable String projectId) {
        return Result.success(progressService.getProgressesByProjectId(projectId));
    }

    @PostMapping
    public Result<ProjectProgress> createProgress(@RequestBody ProjectProgress progress) {
        try {
            ProjectProgress created = progressService.createProgress(progress);
            return Result.success(created);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }
}
