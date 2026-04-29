package com.charity.service;

import com.charity.entity.Donation;
import com.charity.entity.Invoice;
import com.charity.store.DataStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class InvoiceService {

    @Autowired
    private DataStore dataStore;

    @Autowired
    private DonationService donationService;

    public List<Invoice> getAllInvoices() {
        return new ArrayList<>(dataStore.getInvoices().values());
    }

    public Invoice getInvoiceById(String id) {
        return dataStore.getInvoices().get(id);
    }

    public List<Invoice> getInvoicesByDonationId(String donationId) {
        return dataStore.getInvoices().values().stream()
                .filter(i -> donationId.equals(i.getDonationId()))
                .collect(Collectors.toList());
    }

    public List<Invoice> getInvoicesByStatus(String status) {
        return dataStore.getInvoices().values().stream()
                .filter(i -> status.equals(i.getStatus()))
                .collect(Collectors.toList());
    }

    public Invoice createInvoice(Invoice invoice) {
        Donation donation = donationService.getDonationById(invoice.getDonationId());
        if (donation == null) {
            throw new RuntimeException("捐赠记录不存在");
        }
        if (!"SUCCESS".equals(donation.getStatus())) {
            throw new RuntimeException("只有成功的捐赠才能申请票据");
        }
        List<Invoice> existingInvoices = getInvoicesByDonationId(invoice.getDonationId());
        if (!existingInvoices.isEmpty()) {
            throw new RuntimeException("该捐赠已申请过票据");
        }
        String id = dataStore.generateInvoiceId();
        invoice.setId(id);
        invoice.setDonorName(donation.getDonorName());
        invoice.setDonorEmail(donation.getDonorEmail());
        invoice.setDonorPhone(donation.getDonorPhone());
        invoice.setAmount(donation.getAmount());
        invoice.setStatus("PENDING");
        invoice.setCreatedAt(LocalDateTime.now());
        dataStore.getInvoices().put(id, invoice);
        donationService.requestInvoice(invoice.getDonationId());
        return invoice;
    }

    public Invoice approveInvoice(String id, String processedBy) {
        Invoice invoice = dataStore.getInvoices().get(id);
        if (invoice == null) {
            throw new RuntimeException("票据申请不存在");
        }
        if (!"PENDING".equals(invoice.getStatus())) {
            throw new RuntimeException("票据状态不正确");
        }
        invoice.setStatus("APPROVED");
        invoice.setProcessedAt(LocalDateTime.now());
        invoice.setProcessedBy(processedBy);
        return invoice;
    }

    public Invoice rejectInvoice(String id, String rejectReason, String processedBy) {
        Invoice invoice = dataStore.getInvoices().get(id);
        if (invoice == null) {
            throw new RuntimeException("票据申请不存在");
        }
        if (!"PENDING".equals(invoice.getStatus())) {
            throw new RuntimeException("票据状态不正确");
        }
        invoice.setStatus("REJECTED");
        invoice.setRejectReason(rejectReason);
        invoice.setProcessedAt(LocalDateTime.now());
        invoice.setProcessedBy(processedBy);
        return invoice;
    }

    public Invoice issueInvoice(String id) {
        Invoice invoice = dataStore.getInvoices().get(id);
        if (invoice == null) {
            throw new RuntimeException("票据申请不存在");
        }
        if (!"APPROVED".equals(invoice.getStatus())) {
            throw new RuntimeException("只有已批准的票据才能开具");
        }
        invoice.setStatus("ISSUED");
        return invoice;
    }
}
