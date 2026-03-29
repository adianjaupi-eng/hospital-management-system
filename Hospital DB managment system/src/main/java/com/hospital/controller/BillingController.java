package com.hospital.controller;

import com.hospital.dto.BillingDTO;
import com.hospital.service.BillingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/billing")
@RequiredArgsConstructor
public class BillingController {

    private final BillingService billingService;

    @PostMapping
    public ResponseEntity<BillingDTO> generateBill(@RequestParam Long admissionId) {
        return new ResponseEntity<>(billingService.generateBill(admissionId), HttpStatus.CREATED);
    }

    @PutMapping("/{id}/pay")
    public ResponseEntity<Void> processPayment(@PathVariable Long id, @RequestParam BigDecimal amount) {
        billingService.processPayment(id, amount);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<BillingDTO>> getPatientBills(@PathVariable Long patientId) {
        return ResponseEntity.ok(billingService.getPatientBills(patientId));
    }
}
