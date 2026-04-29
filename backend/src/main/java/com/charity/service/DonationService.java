package com.charity.service;

import com.charity.entity.Donation;
import com.charity.entity.Project;
import com.charity.store.DataStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class DonationService {

    @Autowired
    private DataStore dataStore;

    @Autowired
    private ProjectService projectService;

    public List<Donation> getAllDonations() {
        return new ArrayList<>(dataStore.getDonations().values());
    }

    public Donation getDonationById(String id) {
        return dataStore.getDonations().get(id);
    }

    public List<Donation> getDonationsByProjectId(String projectId) {
        return dataStore.getDonations().values().stream()
                .filter(d -> projectId.equals(d.getProjectId()))
                .collect(Collectors.toList());
    }

    public List<Donation> getDonationsByDonorEmail(String email) {
        return dataStore.getDonations().values().stream()
                .filter(d -> email.equals(d.getDonorEmail()))
                .collect(Collectors.toList());
    }

    public Donation createDonation(Donation donation) {
        Project project = projectService.getProjectById(donation.getProjectId());
        if (project == null) {
            throw new RuntimeException("项目不存在");
        }
        if (!"ACTIVE".equals(project.getStatus())) {
            throw new RuntimeException("项目不可捐赠");
        }
        String id = dataStore.generateDonationId();
        donation.setId(id);
        donation.setProjectName(project.getName());
        donation.setStatus("PENDING");
        donation.setCreatedAt(LocalDateTime.now());
        donation.setInvoiceRequested(false);
        dataStore.getDonations().put(id, donation);
        return donation;
    }

    public Donation processPayment(String donationId) {
        Donation donation = dataStore.getDonations().get(donationId);
        if (donation == null) {
            throw new RuntimeException("捐赠记录不存在");
        }
        if (!"PENDING".equals(donation.getStatus())) {
            throw new RuntimeException("捐赠状态不正确");
        }
        donation.setStatus("SUCCESS");
        donation.setPaidAt(LocalDateTime.now());
        projectService.updateRaisedAmount(donation.getProjectId(), donation.getAmount());
        return donation;
    }

    public Donation requestInvoice(String donationId) {
        Donation donation = dataStore.getDonations().get(donationId);
        if (donation == null) {
            throw new RuntimeException("捐赠记录不存在");
        }
        if (!"SUCCESS".equals(donation.getStatus())) {
            throw new RuntimeException("只有成功的捐赠才能申请票据");
        }
        if (donation.isInvoiceRequested()) {
            throw new RuntimeException("已经申请过票据");
        }
        donation.setInvoiceRequested(true);
        return donation;
    }
}
