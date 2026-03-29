package com.hospital.security;

import com.hospital.model.Appointment;
import com.hospital.model.enums.Role;
import com.hospital.repository.AppointmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;

import org.springframework.stereotype.Component;

import java.util.List;

@Component("appointmentSecurity")
@RequiredArgsConstructor
public class AppointmentSecurity {

    private final AppointmentRepository appointmentRepository;

    public boolean canAccess(Long appointmentId, Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return false;
        }

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        Role userRole = userDetails.getRole();

        // Admin can access all appointments
        if (userRole == Role.ADMIN) {
            return true;
        }

        // Receptionist can access all appointments
        if (userRole == Role.RECEPTIONIST) {
            return true;
        }

        // Doctors can access their own appointments
        if (userRole == Role.DOCTOR) {
            return isDoctorAppointment(appointmentId, userDetails.getUserId());
        }

        // Patients can access their own appointments
        if (userRole == Role.PATIENT) {
            return isPatientAppointment(appointmentId, userDetails.getUserId());
        }

        return false;
    }

    private boolean isDoctorAppointment(Long appointmentId, Long doctorId) {
        List<Appointment> doctorAppointments = appointmentRepository.findByDoctorDoctorId(doctorId);
        return doctorAppointments.stream()
                .anyMatch(appointment -> appointment.getAppointmentId().equals(appointmentId));
    }

    private boolean isPatientAppointment(Long appointmentId, Long patientId) {
        List<Appointment> patientAppointments = appointmentRepository.findByPatientPatientId(patientId);
        return patientAppointments.stream()
                .anyMatch(appointment -> appointment.getAppointmentId().equals(appointmentId));
    }
}
