package com.hospital.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class BillingDTO {
    private Long billId;
    private Long patientId;
    private String patientName;
    private Long admissionId;
    private BigDecimal totalAmount;
    private BigDecimal paidAmount;
    private String paymentStatus;
    private LocalDateTime billingDate;
    private LocalDateTime paymentDate;

    // Getters
    public Long getBillId() {
        return billId;
    }

    public Long getPatientId() {
        return patientId;
    }

    public String getPatientName() {
        return patientName;
    }

    public Long getAdmissionId() {
        return admissionId;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public BigDecimal getPaidAmount() {
        return paidAmount;
    }

    public String getPaymentStatus() {
        return paymentStatus;
    }

    public LocalDateTime getBillingDate() {
        return billingDate;
    }

    public LocalDateTime getPaymentDate() {
        return paymentDate;
    }
}
