package com.hospital.service;

import com.hospital.dto.BillingDTO;
import com.hospital.exception.InvalidRequestException;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.model.Admission;
import com.hospital.model.Billing;
import com.hospital.repository.AdmissionRepository;
import com.hospital.repository.BillingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BillingService {

    private final BillingRepository billingRepository;
    private final AdmissionRepository admissionRepository;

    @Transactional
    public BillingDTO generateBill(Long admissionId) {
        if (admissionId == null)
            throw new InvalidRequestException("Admission ID is required");

        Admission admission = admissionRepository.findById(admissionId)
                .orElseThrow(() -> new ResourceNotFoundException("Admission not found"));

        // Calculate days stayed
        LocalDateTime start = admission.getAdmissionDate();
        LocalDateTime end = admission.getDischargeDate() != null ? admission.getDischargeDate() : LocalDateTime.now();
        long days = ChronoUnit.DAYS.between(start, end);
        if (days == 0)
            days = 1; // Minimum 1 day

        BigDecimal dailyRate = admission.getRoom() != null && admission.getRoom().getDailyRate() != null
                ? admission.getRoom().getDailyRate()
                : BigDecimal.ZERO;

        BigDecimal totalAmount = dailyRate.multiply(BigDecimal.valueOf(days));

        Billing bill = new Billing();
        bill.setPatient(admission.getPatient());
        bill.setAdmission(admission);
        bill.setTotalAmount(totalAmount);
        bill.setPaymentStatus("Pending");
        bill.setBillingDate(LocalDateTime.now());

        return mapEntityToDto(billingRepository.save(bill));
    }

    @Transactional
    public void processPayment(Long billId, BigDecimal amount) {
        if (billId == null)
            throw new InvalidRequestException("Bill ID cannot be null");
        Billing bill = billingRepository.findById(billId)
                .orElseThrow(() -> new ResourceNotFoundException("Bill not found"));

        BigDecimal paid = bill.getPaidAmount() != null ? bill.getPaidAmount() : BigDecimal.ZERO;
        bill.setPaidAmount(paid.add(amount));

        if (bill.getPaidAmount().compareTo(bill.getTotalAmount()) >= 0) {
            bill.setPaymentStatus("Paid");
        } else {
            bill.setPaymentStatus("Partial");
        }
        bill.setPaymentDate(LocalDateTime.now());
        billingRepository.save(bill);
    }

    public List<BillingDTO> getPatientBills(Long patientId) {
        return billingRepository.findByPatientPatientId(patientId).stream()
                .map(this::mapEntityToDto)
                .collect(Collectors.toList());
    }

    private BillingDTO mapEntityToDto(Billing entity) {
        BillingDTO dto = new BillingDTO();
        dto.setBillId(entity.getBillId());
        dto.setPatientId(entity.getPatient().getPatientId());
        dto.setPatientName(entity.getPatient().getFirstName() + " " + entity.getPatient().getLastName());
        if (entity.getAdmission() != null) {
            dto.setAdmissionId(entity.getAdmission().getAdmissionId());
        }
        dto.setTotalAmount(entity.getTotalAmount());
        dto.setPaidAmount(entity.getPaidAmount());
        dto.setPaymentStatus(entity.getPaymentStatus());
        dto.setBillingDate(entity.getBillingDate());
        dto.setPaymentDate(entity.getPaymentDate());
        return dto;
    }
}
