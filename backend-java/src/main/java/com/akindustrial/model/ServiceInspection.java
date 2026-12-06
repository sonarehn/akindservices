package com.akindustrial.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "service_inspections")
public class ServiceInspection {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "reference_code", nullable = false, unique = true, length = 32)
    private String referenceCode;

    @Column(name = "service_type", nullable = false, length = 140)
    private String serviceType;

    @Column(name = "company_name", nullable = false, length = 140)
    private String companyName;

    @Column(name = "contact_phone", nullable = false, length = 40)
    private String contactPhone;

    @Column(name = "contact_email", length = 140)
    private String contactEmail;

    @Column(name = "site_location", nullable = false, length = 240)
    private String siteLocation;

    @Column(name = "preferred_date", length = 40)
    private String preferredDate;

    @Column(name = "scope_details", nullable = false, columnDefinition = "TEXT")
    private String scopeDetails;

    @Column(nullable = false, length = 30)
    private String status = "pending";

    @Column(name = "assigned_engineer", nullable = false, length = 80)
    private String assignedEngineer = "Field Team";

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    public Long getId() { return id; }
    public String getReferenceCode() { return referenceCode; }
    public void setReferenceCode(String referenceCode) { this.referenceCode = referenceCode; }
    public String getServiceType() { return serviceType; }
    public void setServiceType(String serviceType) { this.serviceType = serviceType; }
    public String getCompanyName() { return companyName; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }
    public String getContactPhone() { return contactPhone; }
    public void setContactPhone(String contactPhone) { this.contactPhone = contactPhone; }
    public String getContactEmail() { return contactEmail; }
    public void setContactEmail(String contactEmail) { this.contactEmail = contactEmail; }
    public String getSiteLocation() { return siteLocation; }
    public void setSiteLocation(String siteLocation) { this.siteLocation = siteLocation; }
    public String getPreferredDate() { return preferredDate; }
    public void setPreferredDate(String preferredDate) { this.preferredDate = preferredDate; }
    public String getScopeDetails() { return scopeDetails; }
    public void setScopeDetails(String scopeDetails) { this.scopeDetails = scopeDetails; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getAssignedEngineer() { return assignedEngineer; }
    public void setAssignedEngineer(String assignedEngineer) { this.assignedEngineer = assignedEngineer; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
