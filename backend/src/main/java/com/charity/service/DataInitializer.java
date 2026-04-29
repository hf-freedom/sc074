package com.charity.service;

import com.charity.entity.*;
import com.charity.store.DataStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private DataStore dataStore;

    @Override
    public void run(String... args) throws Exception {
        initProjects();
        initDonations();
        initSampleData();
    }

    private void initProjects() {
        Project project1 = createProject(
            "山区儿童助学计划",
            "为山区贫困儿童提供助学金和学习用品，帮助他们完成学业",
            new BigDecimal("500000")
        );
        
        List<BudgetItem> budgetItems1 = new ArrayList<>();
        budgetItems1.add(createBudgetItem("助学金", "学生学费和生活费", new BigDecimal("300000")));
        budgetItems1.add(createBudgetItem("学习用品", "书籍、文具等", new BigDecimal("100000")));
        budgetItems1.add(createBudgetItem("志愿者费用", "志愿者交通和食宿", new BigDecimal("50000")));
        budgetItems1.add(createBudgetItem("其他费用", "宣传和管理费用", new BigDecimal("50000")));
        project1.setBudgetItems(budgetItems1);
        
        List<Milestone> milestones1 = new ArrayList<>();
        milestones1.add(createMilestone("启动阶段", "筹集启动资金，开展前期调研", new BigDecimal("100000")));
        milestones1.add(createMilestone("第一学期", "资助第一批学生", new BigDecimal("200000")));
        milestones1.add(createMilestone("第二学期", "资助第二批学生", new BigDecimal("350000")));
        milestones1.add(createMilestone("完成", "项目完成，提交最终报告", new BigDecimal("500000")));
        project1.setMilestones(milestones1);
        project1.setStatus("ACTIVE");
        project1.setExpectedEndDate(LocalDateTime.now().plusMonths(12));
        
        saveProject(project1);

        Project project2 = createProject(
            "灾区重建援助",
            "为受灾地区提供重建资金和物资援助",
            new BigDecimal("1000000")
        );
        
        List<BudgetItem> budgetItems2 = new ArrayList<>();
        budgetItems2.add(createBudgetItem("房屋重建", "受灾群众房屋重建", new BigDecimal("600000")));
        budgetItems2.add(createBudgetItem("物资援助", "食品、衣物、药品等", new BigDecimal("200000")));
        budgetItems2.add(createBudgetItem("医疗援助", "医疗队和医疗设备", new BigDecimal("100000")));
        budgetItems2.add(createBudgetItem("其他费用", "管理和运输费用", new BigDecimal("100000")));
        project2.setBudgetItems(budgetItems2);
        
        List<Milestone> milestones2 = new ArrayList<>();
        milestones2.add(createMilestone("紧急救援", "提供紧急物资援助", new BigDecimal("200000")));
        milestones2.add(createMilestone("临时安置", "搭建临时安置点", new BigDecimal("400000")));
        milestones2.add(createMilestone("重建启动", "开始房屋重建", new BigDecimal("700000")));
        milestones2.add(createMilestone("完成重建", "完成所有重建工作", new BigDecimal("1000000")));
        project2.setMilestones(milestones2);
        project2.setStatus("ACTIVE");
        project2.setExpectedEndDate(LocalDateTime.now().plusMonths(18));
        project2.setRaisedAmount(new BigDecimal("200000"));
        project2.setCurrentMilestoneIndex(1);
        
        if (project2.getMilestones() != null && !project2.getMilestones().isEmpty()) {
            Milestone firstMilestone = project2.getMilestones().get(0);
            firstMilestone.setAchieved(true);
            firstMilestone.setAchievedAt(LocalDateTime.now().minusDays(10));
        }
        
        saveProject(project2);

        Project project3 = createProject(
            "环保植树行动",
            "在荒漠化地区植树造林，改善生态环境",
            new BigDecimal("300000")
        );
        
        List<BudgetItem> budgetItems3 = new ArrayList<>();
        budgetItems3.add(createBudgetItem("树苗采购", "购买各类树苗", new BigDecimal("150000")));
        budgetItems3.add(createBudgetItem("种植费用", "人工和机械费用", new BigDecimal("80000")));
        budgetItems3.add(createBudgetItem("养护费用", "后期养护管理", new BigDecimal("50000")));
        budgetItems3.add(createBudgetItem("其他费用", "宣传和管理", new BigDecimal("20000")));
        project3.setBudgetItems(budgetItems3);
        
        List<Milestone> milestones3 = new ArrayList<>();
        milestones3.add(createMilestone("准备阶段", "场地勘察和树苗采购", new BigDecimal("50000")));
        milestones3.add(createMilestone("植树期", "集中植树造林", new BigDecimal("200000")));
        milestones3.add(createMilestone("养护期", "一年养护期", new BigDecimal("280000")));
        milestones3.add(createMilestone("完成", "项目验收", new BigDecimal("300000")));
        project3.setMilestones(milestones3);
        project3.setStatus("DRAFT");
        project3.setExpectedEndDate(LocalDateTime.now().plusMonths(24));
        
        saveProject(project3);
    }

    private void initDonations() {
        Donation donation1 = createDonation(
            "张三",
            "zhangsan@example.com",
            "13800138001",
            "PRJ000001",
            "山区儿童助学计划",
            new BigDecimal("1000"),
            "ALIPAY"
        );
        donation1.setStatus("SUCCESS");
        donation1.setPaidAt(LocalDateTime.now().minusDays(5));
        saveDonation(donation1);

        Donation donation2 = createDonation(
            "李四",
            "lisi@example.com",
            "13900139002",
            "PRJ000002",
            "灾区重建援助",
            new BigDecimal("5000"),
            "WECHAT"
        );
        donation2.setStatus("SUCCESS");
        donation2.setPaidAt(LocalDateTime.now().minusDays(3));
        saveDonation(donation2);

        Donation donation3 = createDonation(
            "王五",
            "wangwu@example.com",
            "13700137003",
            "PRJ000001",
            "山区儿童助学计划",
            new BigDecimal("2000"),
            "BANK_TRANSFER"
        );
        donation3.setStatus("PENDING");
        saveDonation(donation3);
    }

    private void initSampleData() {
        ProjectProgress progress = new ProjectProgress();
        progress.setProjectId("PRJ000001");
        progress.setProjectName("山区儿童助学计划");
        progress.setTitle("项目正式启动");
        progress.setContent("我们很高兴地宣布，山区儿童助学计划正式启动。首批志愿者已经前往山区进行实地考察，将为符合条件的儿童建立资助档案。");
        progress.setProgressPercentage(10);
        progress.setCreatedBy("系统管理员");
        progress.setCreatedAt(LocalDateTime.now().minusDays(10));
        dataStore.getProjectProgresses().put(dataStore.generateProgressId(), progress);

        Invoice invoice = new Invoice();
        invoice.setDonationId("DON000001");
        invoice.setDonorName("张三");
        invoice.setDonorEmail("zhangsan@example.com");
        invoice.setDonorPhone("13800138001");
        invoice.setAmount(new BigDecimal("1000"));
        invoice.setInvoiceType("PERSONAL");
        invoice.setInvoiceTitle("张三");
        invoice.setStatus("PENDING");
        invoice.setCreatedAt(LocalDateTime.now().minusDays(2));
        dataStore.getInvoices().put(dataStore.generateInvoiceId(), invoice);
    }

    private Project createProject(String name, String description, BigDecimal targetAmount) {
        Project project = new Project();
        project.setId(dataStore.generateProjectId());
        project.setName(name);
        project.setDescription(description);
        project.setTargetAmount(targetAmount);
        project.setRaisedAmount(BigDecimal.ZERO);
        project.setStatus("DRAFT");
        project.setCreatedAt(LocalDateTime.now());
        project.setUpdatedAt(LocalDateTime.now());
        project.setBudgetItems(new ArrayList<>());
        project.setMilestones(new ArrayList<>());
        project.setCurrentMilestoneIndex(0);
        return project;
    }

    private BudgetItem createBudgetItem(String category, String description, BigDecimal amount) {
        BudgetItem item = new BudgetItem();
        item.setId(UUID.randomUUID().toString().substring(0, 8));
        item.setCategory(category);
        item.setDescription(description);
        item.setAmount(amount);
        item.setUsedAmount(BigDecimal.ZERO);
        return item;
    }

    private Milestone createMilestone(String name, String description, BigDecimal targetAmount) {
        Milestone milestone = new Milestone();
        milestone.setId(UUID.randomUUID().toString().substring(0, 8));
        milestone.setName(name);
        milestone.setDescription(description);
        milestone.setTargetAmount(targetAmount);
        milestone.setTargetDate(LocalDateTime.now().plusMonths(6));
        milestone.setAchieved(false);
        return milestone;
    }

    private Donation createDonation(String name, String email, String phone, 
                                      String projectId, String projectName,
                                      BigDecimal amount, String paymentMethod) {
        Donation donation = new Donation();
        donation.setId(dataStore.generateDonationId());
        donation.setDonorName(name);
        donation.setDonorEmail(email);
        donation.setDonorPhone(phone);
        donation.setProjectId(projectId);
        donation.setProjectName(projectName);
        donation.setAmount(amount);
        donation.setPaymentMethod(paymentMethod);
        donation.setStatus("PENDING");
        donation.setCreatedAt(LocalDateTime.now());
        donation.setInvoiceRequested(false);
        return donation;
    }

    private void saveProject(Project project) {
        dataStore.getProjects().put(project.getId(), project);
    }

    private void saveDonation(Donation donation) {
        dataStore.getDonations().put(donation.getId(), donation);
    }
}
