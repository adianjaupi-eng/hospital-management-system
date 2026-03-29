package com.hospital.controller;

import com.hospital.dto.PatientDTO;

import com.hospital.service.PatientService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/patients")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class EnhancedPatientController {

    private final PatientService patientService;
    private final com.hospital.service.MedicalRecordService medicalRecordService;

    @Operation(summary = "Get patient medical history")
    @GetMapping("/{id}/history")
    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR') or @patientSecurity.isOwner(#id, authentication)")
    public ResponseEntity<List<com.hospital.dto.MedicalRecordDTO>> getPatientHistory(@PathVariable Long id) {
        return ResponseEntity.ok(medicalRecordService.getMedicalHistory(id));
    }

    @Operation(summary = "Create a new patient")
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RECEPTIONIST')")
    public ResponseEntity<PatientDTO> createPatient(@Valid @RequestBody PatientDTO patientDTO) {
        PatientDTO createdPatient = patientService.createPatient(patientDTO);
        return new ResponseEntity<>(createdPatient, HttpStatus.CREATED);
    }

    @Operation(summary = "Get patient by ID")
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR', 'PATIENT') or @patientSecurity.isOwner(#id, authentication)")
    public ResponseEntity<PatientDTO> getPatientById(@PathVariable Long id) {
        PatientDTO patient = patientService.getPatientById(id);
        return ResponseEntity.ok(patient);
    }

    @Operation(summary = "Update patient information")
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RECEPTIONIST') or @patientSecurity.isOwner(#id, authentication)")
    public ResponseEntity<PatientDTO> updatePatient(
            @PathVariable Long id,
            @Valid @RequestBody PatientDTO patientDTO) {
        PatientDTO updatedPatient = patientService.updatePatient(id, patientDTO);
        return ResponseEntity.ok(updatedPatient);
    }

    @Operation(summary = "Delete patient")
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deletePatient(@PathVariable Long id) {
        patientService.deletePatient(id);
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "Get all patients with pagination")
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR', 'RECEPTIONIST')")
    public ResponseEntity<Page<PatientDTO>> getAllPatients(
            @RequestParam(required = false) String search,
            Pageable pageable) {
        Page<PatientDTO> patients = patientService.getAllPatients(search, pageable);
        return ResponseEntity.ok(patients);
    }

    @Operation(summary = "Get patient by user ID")
    @GetMapping("/by-user/{userId}")
    @PreAuthorize("hasRole('PATIENT') or hasRole('ADMIN')")
    public ResponseEntity<PatientDTO> getPatientByUserId(@PathVariable Long userId) {
        PatientDTO patient = patientService.getPatientByUserId(userId);
        return ResponseEntity.ok(patient);
    }

    @Operation(summary = "Search patients by name or email")
    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR', 'RECEPTIONIST')")
    public ResponseEntity<List<PatientDTO>> searchPatients(@RequestParam String query) {
        List<PatientDTO> patients = patientService.searchPatients(query);
        return ResponseEntity.ok(patients);
    }
}
