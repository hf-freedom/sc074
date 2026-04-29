package com.charity.controller;

import com.charity.common.Result;
import com.charity.entity.Invoice;
import com.charity.service.InvoiceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/invoices")
@CrossOrigin(origins = "*")
public class InvoiceController {

    @Autowired
    private InvoiceService invoiceService;

    @GetMapping
    public Result<List<Invoice>> getAllInvoices() {
        return Result.success(invoiceService.getAllInvoices());
    }

    @GetMapping("/{id}")
    public Result<Invoice> getInvoiceById(@PathVariable String id) {
        Invoice invoice = invoiceService.getInvoiceById(id);
        if (invoice == null) {
            return Result.error("票据申请不存在");
        }
        return Result.success(invoice);
    }

    @GetMapping("/donation/{donationId}")
    public Result<List<Invoice>> getInvoicesByDonationId(@PathVariable String donationId) {
        return Result.success(invoiceService.getInvoicesByDonationId(donationId));
    }

    @GetMapping("/status/{status}")
    public Result<List<Invoice>> getInvoicesByStatus(@PathVariable String status) {
        return Result.success(invoiceService.getInvoicesByStatus(status));
    }

    @PostMapping
    public Result<Invoice> createInvoice(@RequestBody Invoice invoice) {
        try {
            Invoice created = invoiceService.createInvoice(invoice);
            return Result.success(created);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/{id}/approve")
    public Result<Invoice> approveInvoice(@PathVariable String id, @RequestBody Map<String, String> params) {
        try {
            String processedBy = params.getOrDefault("processedBy", "系统管理员");
            Invoice updated = invoiceService.approveInvoice(id, processedBy);
            return Result.success(updated);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/{id}/reject")
    public Result<Invoice> rejectInvoice(@PathVariable String id, @RequestBody Map<String, String> params) {
        try {
            String rejectReason = params.get("rejectReason");
            String processedBy = params.getOrDefault("processedBy", "系统管理员");
            Invoice updated = invoiceService.rejectInvoice(id, rejectReason, processedBy);
            return Result.success(updated);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/{id}/issue")
    public Result<Invoice> issueInvoice(@PathVariable String id) {
        try {
            Invoice updated = invoiceService.issueInvoice(id);
            return Result.success(updated);
        } catch (Exception e) {
            return Result.error(e.getMessage());
        }
    }
}
