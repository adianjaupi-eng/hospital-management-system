package com.hospital.service;

import com.hospital.dto.AdmissionDTO;
import com.hospital.exception.InvalidRequestException;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.model.Admission;
import com.hospital.model.Doctor;
import com.hospital.model.Patient;
import com.hospital.model.Room;
import com.hospital.repository.AdmissionRepository;
import com.hospital.repository.DoctorRepository;
import com.hospital.repository.PatientRepository;
import com.hospital.repository.RoomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AdmissionService {

    private final AdmissionRepository admissionRepository;
    private final PatientRepository patientRepository;
    private final RoomRepository roomRepository;
    private final DoctorRepository doctorRepository;

    @Transactional
    public AdmissionDTO admitPatient(AdmissionDTO dto) {
        Long patientId = dto.getPatientId();
        if (patientId == null)
            throw new InvalidRequestException("Patient ID is required");

        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found"));
        Room room = null;
        Long roomId = dto.getRoomId();
        if (roomId != null) {
            room = roomRepository.findById(roomId)
                    .orElseThrow(() -> new ResourceNotFoundException("Room not found"));
            // Check room availability logic here if strict
            room.setStatus("Occupied");
            roomRepository.save(room);
        }
        Doctor doctor = null;
        Long doctorId = dto.getDoctorId();
        if (doctorId != null) {
            doctor = doctorRepository.findById(doctorId)
                    .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
        }

        Admission admission = new Admission();
        admission.setPatient(patient);
        admission.setRoom(room);
        admission.setDoctor(doctor);
        admission.setAdmissionDate(LocalDateTime.now());
        admission.setStatus("Admitted");
        admission.setReason(dto.getReason());

        return mapEntityToDto(admissionRepository.save(admission));
    }

    @Transactional
    public AdmissionDTO dischargePatient(Long admissionId) {
        if (admissionId == null)
            throw new InvalidRequestException("Admission ID is required");

        Admission admission = admissionRepository.findById(admissionId)
                .orElseThrow(() -> new ResourceNotFoundException("Admission not found"));

        admission.setDischargeDate(LocalDateTime.now());
        admission.setStatus("Discharged");

        if (admission.getRoom() != null) {
            Room room = admission.getRoom();
            room.setStatus("Available");
            roomRepository.save(room);
        }

        return mapEntityToDto(admissionRepository.save(admission));
    }

    private AdmissionDTO mapEntityToDto(Admission entity) {
        AdmissionDTO dto = new AdmissionDTO();
        dto.setAdmissionId(entity.getAdmissionId());
        dto.setPatientId(entity.getPatient().getPatientId());
        if (entity.getRoom() != null) {
            dto.setRoomId(entity.getRoom().getRoomId());
            dto.setRoomNumber(entity.getRoom().getRoomNumber());
        }
        if (entity.getDoctor() != null) {
            dto.setDoctorId(entity.getDoctor().getDoctorId());
        }
        dto.setAdmissionDate(entity.getAdmissionDate());
        dto.setDischargeDate(entity.getDischargeDate());
        dto.setReason(entity.getReason());
        dto.setStatus(entity.getStatus());
        return dto;
    }
}
