package com.charity.controller;

import com.charity.common.Result;
import com.charity.entity.Donation;
import com.charity.service.DonationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/donations")
@CrossOrigin(origins = "*")
public class DonationController {

    @Autowired
    private DonationService donationService;

    @GetMapping
    public Result<List<Donation>> getAllDonations() {
        return Result.success(donationService.getAllDonations());
    }

    @GetMapping("/{id}")
    public Result<Donation> getDonationById(@PathVariable String id) {
        Donation donation = donationService.getDonationById(id);
        if (donation == null) {
            return Result.error("捐赠记录不存在");
        }
        return Result.success(donation);
    }

    @GetMapping("/project/{projectId}")
    public Result<List<Donation>> getDonationsByProjectId(@PathVariable String projectId) {
        return Result.success(donationService.getDonationsByProjectId(projectId));
    }

    @GetMapping("/donor/{email}")
    public Result<List<Donation>> getDonationsByDonorEmail(@PathVariable String email) {
        return Result.success(donationService.getDonationsByDonorEmail(email));
    }

    @PostMapping
    public Result<Donation> createDonation(@RequestBody Donation donation) {
        try {
            Donation created = donationService.createDonation(donation);
            return Result.success(created);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/{id}/pay")
    public Result<Donation> processPayment(@PathVariable String id) {
        try {
            Donation updated = donationService.processPayment(id);
            return Result.success(updated);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/{id}/invoice")
    public Result<Donation> requestInvoice(@PathVariable String id) {
        try {
            Donation updated = donationService.requestInvoice(id);
            return Result.success(updated);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }
}
