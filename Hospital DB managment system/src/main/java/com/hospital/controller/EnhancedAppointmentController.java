package com.hospital.controller;

import com.hospital.dto.AppointmentDTO;
import com.hospital.model.enums.AppointmentStatus;
import com.hospital.service.AppointmentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/appointments")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class EnhancedAppointmentController {

    private final AppointmentService appointmentService;

    @Operation(summary = "Book a new appointment")
    @PostMapping
    @PreAuthorize("hasAnyRole('PATIENT', 'ADMIN', 'RECEPTIONIST')")
    public ResponseEntity<AppointmentDTO> bookAppointment(@Valid @RequestBody AppointmentDTO appointmentDTO) {
        AppointmentDTO createdAppointment = appointmentService.bookAppointment(appointmentDTO);
        return new ResponseEntity<>(createdAppointment, HttpStatus.CREATED);
    }

    @Operation(summary = "Get appointment by ID")
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR', 'PATIENT') or @appointmentSecurity.canAccess(#id, authentication)")
    public ResponseEntity<AppointmentDTO> getAppointmentById(@PathVariable Long id) {
        AppointmentDTO appointment = appointmentService.getAppointmentById(id);
        return ResponseEntity.ok(appointment);
    }

    @Operation(summary = "Update appointment")
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RECEPTIONIST') or @appointmentSecurity.canAccess(#id, authentication)")
    public ResponseEntity<AppointmentDTO> updateAppointment(
            @PathVariable Long id, 
            @Valid @RequestBody AppointmentDTO appointmentDTO) {
        AppointmentDTO updatedAppointment = appointmentService.updateAppointment(id, appointmentDTO);
        return ResponseEntity.ok(updatedAppointment);
    }

    @Operation(summary = "Cancel appointment")
    @PatchMapping("/{id}/cancel")
    @PreAuthorize("hasAnyRole('ADMIN', 'RECEPTIONIST') or @appointmentSecurity.canAccess(#id, authentication)")
    public ResponseEntity<AppointmentDTO> cancelAppointment(
            @PathVariable Long id,
            @RequestBody(required = false) String cancellationReason) {
        AppointmentDTO cancelledAppointment = appointmentService.cancelAppointment(id, cancellationReason);
        return ResponseEntity.ok(cancelledAppointment);
    }

    @Operation(summary = "Confirm appointment")
    @PatchMapping("/{id}/confirm")
    @PreAuthorize("hasAnyRole('ADMIN', 'RECEPTIONIST', 'DOCTOR')")
    public ResponseEntity<AppointmentDTO> confirmAppointment(@PathVariable Long id) {
        AppointmentDTO confirmedAppointment = appointmentService.confirmAppointment(id);
        return ResponseEntity.ok(confirmedAppointment);
    }

    @Operation(summary = "Check-in patient for appointment")
    @PatchMapping("/{id}/checkin")
    @PreAuthorize("hasAnyRole('ADMIN', 'RECEPTIONIST')")
    public ResponseEntity<AppointmentDTO> checkInAppointment(@PathVariable Long id) {
        AppointmentDTO checkedInAppointment = appointmentService.checkInAppointment(id);
        return ResponseEntity.ok(checkedInAppointment);
    }

    @Operation(summary = "Complete appointment")
    @PatchMapping("/{id}/complete")
    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR')")
    public ResponseEntity<AppointmentDTO> completeAppointment(@PathVariable Long id) {
        AppointmentDTO completedAppointment = appointmentService.completeAppointment(id);
        return ResponseEntity.ok(completedAppointment);
    }

    @Operation(summary = "Get appointments for current user")
    @GetMapping("/my-appointments")
    @PreAuthorize("hasAnyRole('PATIENT', 'DOCTOR')")
    public ResponseEntity<Page<AppointmentDTO>> getMyAppointments(
            @RequestParam(required = false) AppointmentStatus status,
            Pageable pageable) {
        Page<AppointmentDTO> appointments = appointmentService.getMyAppointments(status, pageable);
        return ResponseEntity.ok(appointments);
    }

    @Operation(summary = "Get appointments by patient ID")
    @GetMapping("/patient/{patientId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR') or @patientSecurity.isOwner(#patientId, authentication)")
    public ResponseEntity<Page<AppointmentDTO>> getAppointmentsByPatient(
            @PathVariable Long patientId,
            @RequestParam(required = false) AppointmentStatus status,
            Pageable pageable) {
        Page<AppointmentDTO> appointments = appointmentService.getAppointmentsByPatient(patientId, status, pageable);
        return ResponseEntity.ok(appointments);
    }

    @Operation(summary = "Get appointments by doctor ID")
    @GetMapping("/doctor/{doctorId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR')")
    public ResponseEntity<Page<AppointmentDTO>> getAppointmentsByDoctor(
            @PathVariable Long doctorId,
            @RequestParam(required = false) AppointmentStatus status,
            Pageable pageable) {
        Page<AppointmentDTO> appointments = appointmentService.getAppointmentsByDoctor(doctorId, status, pageable);
        return ResponseEntity.ok(appointments);
    }

    @Operation(summary = "Get available appointment slots for a doctor")
    @GetMapping("/available-slots")
    @PreAuthorize("hasAnyRole('PATIENT', 'ADMIN', 'RECEPTIONIST')")
    public ResponseEntity<List<String>> getAvailableSlots(
            @RequestParam Long doctorId,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate date) {
        List<String> availableSlots = appointmentService.getAvailableSlots(doctorId, date);
        return ResponseEntity.ok(availableSlots);
    }

    @Operation(summary = "Get appointments by date range")
    @GetMapping("/by-date-range")
    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR', 'RECEPTIONIST')")
    public ResponseEntity<Page<AppointmentDTO>> getAppointmentsByDateRange(
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate,
            @RequestParam(required = false) AppointmentStatus status,
            Pageable pageable) {
        Page<AppointmentDTO> appointments = appointmentService.getAppointmentsByDateRange(
                startDate, endDate, status, pageable);
        return ResponseEntity.ok(appointments);
    }
}
