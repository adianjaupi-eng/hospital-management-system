package com.hospital.service;

import com.hospital.dto.MedicalRecordDTO;
import com.hospital.dto.PrescriptionDTO;
import com.hospital.exception.InvalidRequestException;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.model.Doctor;
import com.hospital.model.MedicalRecord;
import com.hospital.model.Patient;
import com.hospital.model.Prescription;
import com.hospital.repository.DoctorRepository;
import com.hospital.repository.MedicalRecordRepository;
import com.hospital.repository.PatientRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MedicalRecordService {

    private final MedicalRecordRepository medicalRecordRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;

    @Transactional
    public MedicalRecordDTO createMedicalRecord(MedicalRecordDTO dto) {
        Long patientId = dto.getPatientId();
        if (patientId == null)
            throw new InvalidRequestException("Patient ID is required");
        Long doctorId = dto.getDoctorId();
        if (doctorId == null)
            throw new InvalidRequestException("Doctor ID is required");

        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found"));
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));

        MedicalRecord record = new MedicalRecord();
        record.setPatient(patient);
        record.setDoctor(doctor);
        record.setVisitDate(dto.getVisitDate() != null ? dto.getVisitDate() : LocalDateTime.now());
        record.setDiagnosis(dto.getDiagnosis());
        record.setTreatment(dto.getTreatment());
        record.setNotes(dto.getNotes());

        if (dto.getPrescriptions() != null && !dto.getPrescriptions().isEmpty()) {
            List<Prescription> prescriptions = new ArrayList<>();
            for (PrescriptionDTO pDto : dto.getPrescriptions()) {
                Prescription p = new Prescription();
                p.setMedicalRecord(record);
                p.setPatient(patient);
                p.setDoctor(doctor);
                p.setMedicationName(pDto.getMedicationName());
                p.setDosage(pDto.getDosage());
                p.setFrequency(pDto.getFrequency());
                p.setDuration(pDto.getDuration());
                p.setInstructions(pDto.getInstructions());
                prescriptions.add(p);
            }
            record.setPrescriptions(prescriptions);
        }

        MedicalRecord savedRecord = medicalRecordRepository.save(record);
        return mapEntityToDto(savedRecord);
    }

    public List<MedicalRecordDTO> getMedicalHistory(Long patientId) {
        return medicalRecordRepository.findByPatientPatientId(patientId).stream()
                .map(this::mapEntityToDto)
                .collect(Collectors.toList());
    }

    private MedicalRecordDTO mapEntityToDto(MedicalRecord entity) {
        MedicalRecordDTO dto = new MedicalRecordDTO();
        dto.setRecordId(entity.getRecordId());
        dto.setPatientId(entity.getPatient().getPatientId());
        dto.setPatientName(entity.getPatient().getFirstName() + " " + entity.getPatient().getLastName());
        dto.setDoctorId(entity.getDoctor().getDoctorId());
        dto.setDoctorName(entity.getDoctor().getFirstName() + " " + entity.getDoctor().getLastName());
        dto.setVisitDate(entity.getVisitDate());
        dto.setDiagnosis(entity.getDiagnosis());
        dto.setTreatment(entity.getTreatment());
        dto.setNotes(entity.getNotes());

        if (entity.getPrescriptions() != null) {
            dto.setPrescriptions(entity.getPrescriptions().stream().map(p -> {
                PrescriptionDTO pDto = new PrescriptionDTO();
                pDto.setPrescriptionId(p.getPrescriptionId());
                pDto.setMedicationName(p.getMedicationName());
                pDto.setDosage(p.getDosage());
                pDto.setFrequency(p.getFrequency());
                pDto.setDuration(p.getDuration());
                pDto.setInstructions(p.getInstructions());
                return pDto;
            }).collect(Collectors.toList()));
        }
        return dto;
    }
}
