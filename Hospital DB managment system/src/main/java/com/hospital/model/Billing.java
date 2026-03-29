package com.hospital.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "billing")
@Data
@NoArgsConstructor
@AllArgsConstructor
@EntityListeners(AuditingEntityListener.class)
public class Billing {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "bill_id")
    private Long billId;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "admission_id")
    private Admission admission;

    @NotNull
    @Column(name = "total_amount", nullable = false)
    private BigDecimal totalAmount;

    @Column(name = "paid_amount")
    private BigDecimal paidAmount;

    @Column(name = "payment_status")
    private String paymentStatus; // Pending, Paid, Partial

    @Column(name = "billing_date")
    private LocalDateTime billingDate;

    @Column(name = "payment_date")
    private LocalDateTime paymentDate;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        if (paidAmount == null) {
            paidAmount = BigDecimal.ZERO;
        }
        if (billingDate == null) {
            billingDate = LocalDateTime.now();
        }
    }

    // Getters
    public Long getBillingId() {
        return billId;
    }

    public Admission getAdmission() {
        return admission;
    }

    public LocalDateTime getAdmissionDate() {
        return admission != null ? admission.getAdmissionDate() : null;
    }

    public LocalDateTime getDischargeDate() {
        return admission != null ? admission.getDischargeDate() : null;
    }

    public Room getRoom() {
        return admission != null ? admission.getRoom() : null;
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
}
