package com.charity.scheduler;

import com.charity.service.AuditAlertService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class AuditScheduler {

    private static final Logger logger = LoggerFactory.getLogger(AuditScheduler.class);

    @Autowired
    private AuditAlertService auditAlertService;

    @Scheduled(cron = "0 0 1 * * ?")
    public void checkOverdueVouchers() {
        logger.info("开始执行定时任务：检查逾期凭证");
        try {
            auditAlertService.generateOverdueVoucherAlerts();
            logger.info("定时任务执行完成：检查逾期凭证");
        } catch (Exception e) {
            logger.error("定时任务执行失败：", e);
        }
    }
}
