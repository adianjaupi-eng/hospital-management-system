package com.hospital.validation.validator;

import com.hospital.dto.AppointmentDTO;
import com.hospital.model.enums.AppointmentStatus;
import com.hospital.repository.AppointmentRepository;
import com.hospital.repository.DoctorRepository;
import com.hospital.repository.PatientRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Component;
import org.springframework.validation.Errors;
import org.springframework.validation.Validator;

import java.time.LocalDateTime;
import java.time.LocalTime;

@Component
@RequiredArgsConstructor
public class AppointmentValidator implements Validator {

    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;

    @Override
    public boolean supports(@NonNull Class<?> clazz) {
        return AppointmentDTO.class.equals(clazz);
    }

    @Override
    public void validate(@NonNull Object target, @NonNull Errors errors) {
        AppointmentDTO appointment = (AppointmentDTO) target;

        // Validate patient exists
        Long patientId = appointment.getPatientId();
        if (patientId != null && !patientRepository.existsById(patientId)) {
            errors.rejectValue("patientId", "invalid.patient", "Patient does not exist");
        }

        // Validate doctor exists
        Long doctorId = appointment.getDoctorId();
        if (doctorId != null && !doctorRepository.existsById(doctorId)) {
            errors.rejectValue("doctorId", "invalid.doctor", "Doctor does not exist");
        }

        // Validate appointment date is not in the past for new appointments
        if (appointment.getAppointmentDate() != null &&
                appointment.getAppointmentDate().isBefore(LocalDateTime.now().toLocalDate())) {
            errors.rejectValue("appointmentDate", "past.date", "Appointment date cannot be in the past");
        }

        // Validate appointment time is within doctor's working hours
        if (appointment.getAppointmentTime() != null && doctorId != null) {
            doctorRepository.findById(doctorId).ifPresent(doctor -> {
                if (doctor.getAvailableFrom() != null && doctor.getAvailableTo() != null) {
                    LocalTime appointmentTime = appointment.getAppointmentTime();
                    LocalTime startTime = LocalTime.parse(doctor.getAvailableFrom());
                    LocalTime endTime = LocalTime.parse(doctor.getAvailableTo());

                    if (appointmentTime.isBefore(startTime) || appointmentTime.isAfter(endTime)) {
                        errors.rejectValue("appointmentTime", "invalid.time",
                                "Appointment time must be within doctor's working hours");
                    }
                }
            });
        }

        // Check for duplicate appointments
        if (appointment.getPatientId() != null &&
                appointment.getDoctorId() != null &&
                appointment.getAppointmentDate() != null &&
                appointment.getAppointmentTime() != null) {

            boolean exists = appointmentRepository.existsByParams(
                    appointment.getPatientId(),
                    appointment.getDoctorId(),
                    appointment.getAppointmentDate(),
                    appointment.getAppointmentTime(),
                    AppointmentStatus.CANCELLED);

            if (exists) {
                errors.reject("duplicate.appointment",
                        "An appointment already exists for this patient with this doctor at the specified time");
            }
        }
    }
}
