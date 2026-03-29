package com.hospital.service;

import com.hospital.dto.AppointmentDTO;
import com.hospital.exception.ConflictException;
import com.hospital.exception.InvalidRequestException;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.model.Appointment;
import com.hospital.model.Doctor;
import com.hospital.model.Patient;
import com.hospital.model.User;
import com.hospital.model.enums.AppointmentStatus;
import com.hospital.repository.AppointmentRepository;
import com.hospital.repository.DoctorRepository;
import com.hospital.repository.PatientRepository;
import com.hospital.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.messaging.simp.SimpMessagingTemplate;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;

    /* -------------------- BOOK -------------------- */

    @Transactional
    @CacheEvict(value = "availableSlots", key = "#dto.doctorId + '-' + #dto.appointmentDate")
    public AppointmentDTO bookAppointment(AppointmentDTO dto) {
        if (dto == null)
            throw new InvalidRequestException("Appointment data is required");

        Long patientId = dto.getPatientId();
        if (patientId == null)
            throw new InvalidRequestException("Patient ID is required");

        Long doctorId = dto.getDoctorId();
        if (doctorId == null)
            throw new InvalidRequestException("Doctor ID is required");

        LocalDate appointmentDate = dto.getAppointmentDate();
        LocalTime appointmentTime = dto.getAppointmentTime();
        if (appointmentDate == null || appointmentTime == null)
            throw new InvalidRequestException("Date and time are required");

        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found"));

        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));

        boolean conflict = appointmentRepository
                .findByDoctorDoctorIdAndAppointmentDate(doctorId, appointmentDate)
                .stream()
                .anyMatch(a -> a.getAppointmentTime().equals(appointmentTime) &&
                        a.getStatus() != AppointmentStatus.CANCELLED);

        if (conflict)
            throw new ConflictException("Doctor is not available at this time");

        Appointment appointment = new Appointment();
        appointment.setPatient(patient);
        appointment.setDoctor(doctor);
        appointment.setAppointmentDate(appointmentDate);
        appointment.setAppointmentTime(appointmentTime);
        appointment.setReason(dto.getReason());
        appointment.setNotes(dto.getNotes());
        appointment.setStatus(AppointmentStatus.SCHEDULED);
        appointment.setCreatedBy(dto.getCreatedBy());

        Appointment savedAppointment = appointmentRepository.save(appointment);
        return mapEntityToDto(savedAppointment);
    }

    /* -------------------- AVAILABLE SLOTS -------------------- */

    @Cacheable(value = "availableSlots", key = "#doctorId + '-' + #date")
    public List<String> getAvailableSlots(Long doctorId, LocalDate date) {
        if (doctorId == null)
            throw new InvalidRequestException("Doctor ID is required");

        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));

        List<LocalTime> booked = appointmentRepository
                .findByDoctorDoctorIdAndAppointmentDate(doctorId, date)
                .stream()
                .filter(a -> a.getStatus() != AppointmentStatus.CANCELLED)
                .map(Appointment::getAppointmentTime)
                .toList();

        LocalTime start = parseTimeOrDefault(doctor.getAvailableFrom(), LocalTime.of(9, 0));
        LocalTime end = parseTimeOrDefault(doctor.getAvailableTo(), LocalTime.of(17, 0));

        List<String> slots = new ArrayList<>();
        while (start.isBefore(end)) {
            if (!booked.contains(start)) {
                slots.add(start.toString());
            }
            start = start.plusMinutes(30);
        }
        return slots;
    }

    private LocalTime parseTimeOrDefault(String value, LocalTime fallback) {
        try {
            return value != null ? LocalTime.parse(value) : fallback;
        } catch (DateTimeParseException e) {
            return fallback;
        }
    }

    /* -------------------- STATUS CHANGES -------------------- */

    @Transactional
    public AppointmentDTO cancelAppointment(Long id, String reason) {
        Appointment appointment = getAppointmentOrThrow(id);
        appointment.setStatus(AppointmentStatus.CANCELLED);
        appointment.setCancellationReason(reason);
        Appointment savedAppointment = appointmentRepository.save(appointment);
        return mapEntityToDto(savedAppointment);
    }

    @Transactional
    public AppointmentDTO confirmAppointment(Long id) {
        Appointment appointment = getAppointmentOrThrow(id);
        appointment.setStatus(AppointmentStatus.CONFIRMED);
        Appointment savedAppointment = appointmentRepository.save(appointment);
        return mapEntityToDto(savedAppointment);
    }

    @Transactional
    public AppointmentDTO checkInAppointment(Long id) {
        Appointment appointment = getAppointmentOrThrow(id);
        appointment.setStatus(AppointmentStatus.IN_PROGRESS);
        appointment.setCheckedInAt(LocalDateTime.now());
        Appointment savedAppointment = appointmentRepository.save(appointment);
        return mapEntityToDto(savedAppointment);
    }

    @Transactional
    public AppointmentDTO completeAppointment(Long id) {
        Appointment appointment = getAppointmentOrThrow(id);
        appointment.setStatus(AppointmentStatus.COMPLETED);
        appointment.setCompletedAt(LocalDateTime.now());
        Appointment savedAppointment = appointmentRepository.save(appointment);

        // Notify patient in real-time
        messagingTemplate.convertAndSendToUser(
                appointment.getPatient().getEmail(),
                "/topic/notifications",
                "Your appointment on " + appointment.getAppointmentDate() + " is complete.");

        return mapEntityToDto(savedAppointment);
    }

    /* -------------------- UPDATE -------------------- */

    @Transactional
    public AppointmentDTO updateAppointment(Long id, AppointmentDTO dto) {
        Appointment appointment = getAppointmentOrThrow(id);

        if (dto.getAppointmentDate() != null)
            appointment.setAppointmentDate(dto.getAppointmentDate());

        if (dto.getAppointmentTime() != null)
            appointment.setAppointmentTime(dto.getAppointmentTime());

        if (dto.getReason() != null)
            appointment.setReason(dto.getReason());

        if (dto.getNotes() != null)
            appointment.setNotes(dto.getNotes());

        if (dto.getStatus() != null) {
            try {
                appointment.setStatus(AppointmentStatus.valueOf(dto.getStatus().toUpperCase()));
            } catch (IllegalArgumentException e) {
                throw new InvalidRequestException("Invalid appointment status: " + dto.getStatus());
            }
        }

        @SuppressWarnings("null")
        Appointment savedAppointment = appointmentRepository.save(appointment);
        return mapEntityToDto(savedAppointment);
    }

    /* -------------------- RESCHEDULE -------------------- */

    @Transactional
    public AppointmentDTO rescheduleAppointment(Long id, LocalDate newDate, LocalTime newTime) {
        Appointment appointment = getAppointmentOrThrow(id);

        boolean conflict = appointmentRepository
                .findByDoctorDoctorIdAndAppointmentDate(
                        appointment.getDoctor().getDoctorId(), newDate)
                .stream()
                .anyMatch(a -> !a.getAppointmentId().equals(id) &&
                        a.getAppointmentTime().equals(newTime) &&
                        a.getStatus() != AppointmentStatus.CANCELLED);

        if (conflict)
            throw new ConflictException("Slot not available");

        appointment.setRescheduledFrom(LocalDateTime.now());
        appointment.setAppointmentDate(newDate);
        appointment.setAppointmentTime(newTime);
        appointment.setStatus(AppointmentStatus.SCHEDULED);

        Appointment savedAppointment = appointmentRepository.save(appointment);
        return mapEntityToDto(savedAppointment);
    }

    /* -------------------- FETCH -------------------- */

    public AppointmentDTO getAppointmentById(Long id) {
        return mapEntityToDto(getAppointmentOrThrow(id));
    }

    public Page<AppointmentDTO> getAppointmentsByPatient(Long patientId,
            AppointmentStatus status,
            Pageable pageable) {
        if (status != null) {
            return appointmentRepository
                    .findByPatientPatientIdAndStatus(patientId, status, pageable)
                    .map(this::mapEntityToDto);
        }
        return appointmentRepository
                .findByPatientPatientId(patientId, pageable)
                .map(this::mapEntityToDto);
    }

    public List<AppointmentDTO> getAppointmentsByPatient(Long patientId) {
        return appointmentRepository.findByPatientPatientId(patientId)
                .stream()
                .map(this::mapEntityToDto)
                .collect(Collectors.toList());
    }

    public Page<AppointmentDTO> getMyAppointments(AppointmentStatus status, Pageable pageable) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String currentUsername = authentication.getName();

        User user = userRepository.findByUsername(currentUsername)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if ("PATIENT".equalsIgnoreCase(user.getAssociatedType())) {
            return getAppointmentsByPatient(user.getAssociatedId(), status, pageable);
        } else if ("DOCTOR".equalsIgnoreCase(user.getAssociatedType())) {
            return getAppointmentsByDoctor(user.getAssociatedId(), status, pageable);
        } else {
            throw new InvalidRequestException("User is not linked to a Patient or Doctor profile");
        }
    }

    public Page<AppointmentDTO> getAppointmentsByDoctor(Long doctorId, AppointmentStatus status, Pageable pageable) {
        if (status != null) {
            return appointmentRepository.findByDoctorDoctorIdAndStatus(doctorId, status, pageable)
                    .map(this::mapEntityToDto);
        }
        return appointmentRepository.findByDoctorDoctorId(doctorId, pageable)
                .map(this::mapEntityToDto);
    }

    public Page<AppointmentDTO> getAppointmentsByDateRange(LocalDate startDate, LocalDate endDate,
            AppointmentStatus status, Pageable pageable) {
        if (status != null) {
            return appointmentRepository.findByAppointmentDateBetweenAndStatus(startDate, endDate, status, pageable)
                    .map(this::mapEntityToDto);
        }
        return appointmentRepository.findByAppointmentDateBetween(startDate, endDate, pageable)
                .map(this::mapEntityToDto);
    }

    /* -------------------- HELPERS -------------------- */

    private Appointment getAppointmentOrThrow(Long id) {
        if (id == null)
            throw new InvalidRequestException("ID is required");

        return appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));
    }

    private AppointmentDTO mapEntityToDto(Appointment entity) {
        if (entity == null) {
            return null;
        }
        AppointmentDTO dto = new AppointmentDTO();
        dto.setAppointmentId(entity.getAppointmentId());
        dto.setPatientId(entity.getPatient().getPatientId());
        dto.setPatientName(entity.getPatient().getFirstName() + " " + entity.getPatient().getLastName());
        dto.setDoctorId(entity.getDoctor().getDoctorId());
        dto.setDoctorName(entity.getDoctor().getFirstName() + " " + entity.getDoctor().getLastName());
        dto.setAppointmentDate(entity.getAppointmentDate());
        dto.setAppointmentTime(entity.getAppointmentTime());
        dto.setStatus(entity.getStatus().name());
        dto.setReason(entity.getReason());
        dto.setNotes(entity.getNotes());
        dto.setCancellationReason(entity.getCancellationReason());
        dto.setCheckedInAt(entity.getCheckedInAt());
        dto.setCompletedAt(entity.getCompletedAt());
        return dto;
    }
}
