package com.hospital.controller;

import com.hospital.dto.AdmissionDTO;
import com.hospital.service.AdmissionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admissions")
@RequiredArgsConstructor
public class AdmissionController {

    private final AdmissionService admissionService;

    @PostMapping
    public ResponseEntity<AdmissionDTO> admitPatient(@Valid @RequestBody AdmissionDTO admissionDTO) {
        return new ResponseEntity<>(admissionService.admitPatient(admissionDTO), HttpStatus.CREATED);
    }

    @PostMapping("/{id}/discharge")
    public ResponseEntity<AdmissionDTO> dischargePatient(@PathVariable Long id) {
        return ResponseEntity.ok(admissionService.dischargePatient(id));
    }
}
