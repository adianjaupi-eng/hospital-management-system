package com.hospital.service;

import com.hospital.dto.PatientDTO;
import com.hospital.exception.ConflictException;
import com.hospital.exception.InvalidRequestException;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.model.Patient;
import com.hospital.repository.PatientRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PatientService {

    private final PatientRepository patientRepository;

    @Transactional
    public PatientDTO createPatient(PatientDTO patientDTO) {
        if (patientRepository.findByEmail(patientDTO.getEmail()).isPresent()) {
            throw new ConflictException("Patient with this email already exists");
        }
        Patient patient = new Patient();
        mapDtoToEntity(patientDTO, patient);
        Patient savedPatient = patientRepository.save(patient);
        return mapEntityToDto(savedPatient);
    }

    @Transactional
    public PatientDTO registerPatient(PatientDTO patientDTO) {
        return createPatient(patientDTO);
    }

    public PatientDTO getPatientById(Long id) {
        if (id == null)
            throw new InvalidRequestException("ID cannot be null");
        Patient patient = patientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with id: " + id));
        return mapEntityToDto(patient);
    }

    public PatientDTO getPatientByUserId(Long userId) {
        Patient patient = patientRepository.findByUserUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found for user id: " + userId));
        return mapEntityToDto(patient);
    }

    @Transactional
    public PatientDTO updatePatient(Long id, PatientDTO patientDTO) {
        if (id == null)
            throw new InvalidRequestException("ID cannot be null");
        Patient patient = patientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with id: " + id));

        // Check email uniqueness if email is changed
        if (patientDTO.getEmail() != null && !patientDTO.getEmail().equals(patient.getEmail())) {
            if (patientRepository.findByEmail(patientDTO.getEmail()).isPresent()) {
                throw new ConflictException("Email already in use");
            }
        }

        mapDtoToEntity(patientDTO, patient);
        // Ensure ID is not overwritten
        patient.setPatientId(id);

        Patient updatedPatient = patientRepository.save(patient);
        return mapEntityToDto(updatedPatient);
    }

    @Transactional
    public void deletePatient(Long id) {
        if (id == null)
            throw new InvalidRequestException("ID cannot be null");

        Patient patient = patientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with id: " + id));

        // Check if patient has any active appointments
        if (patientRepository.hasActiveAppointments(id)) {
            throw new ConflictException("Cannot delete patient with active appointments");
        }

        if (patient == null)
            throw new ResourceNotFoundException("Patient not found");
        patientRepository.delete(patient);
    }

    public Page<PatientDTO> getAllPatients(String search, Pageable pageable) {
        if (search != null && !search.trim().isEmpty()) {
            return patientRepository.searchPatients(search, pageable)
                    .map(this::mapEntityToDto);
        }
        if (pageable == null)
            return Page.empty();
        return patientRepository.findAll(pageable)
                .map(this::mapEntityToDto);
    }

    public Page<PatientDTO> searchPatients(String query, Pageable pageable) {
        return patientRepository.searchPatients(query, pageable)
                .map(this::mapEntityToDto);
    }

    public List<PatientDTO> searchPatients(String query) {
        return patientRepository.searchPatients(query)
                .stream()
                .map(this::mapEntityToDto)
                .toList();
    }

    private void mapDtoToEntity(PatientDTO dto, Patient entity) {
        entity.setFirstName(dto.getFirstName());
        entity.setLastName(dto.getLastName());
        entity.setDateOfBirth(dto.getDateOfBirth());
        if (dto.getGender() != null) {
            entity.setGender(com.hospital.model.enums.Gender.valueOf(dto.getGender().toUpperCase()));
        }
        entity.setContactNumber(dto.getContactNumber());
        entity.setEmail(dto.getEmail());
        entity.setAddress(dto.getAddress());
        entity.setBloodType(dto.getBloodType());
        entity.setEmergencyContactName(dto.getEmergencyContactName());
        entity.setEmergencyContactPhone(dto.getEmergencyContactPhone());
        entity.setMedicalHistory(dto.getMedicalHistory());
        entity.setAllergies(dto.getAllergies());
    }

    private PatientDTO mapEntityToDto(Patient entity) {
        PatientDTO dto = new PatientDTO();
        dto.setPatientId(entity.getPatientId());
        dto.setFirstName(entity.getFirstName());
        dto.setLastName(entity.getLastName());
        dto.setDateOfBirth(entity.getDateOfBirth());
        dto.setGender(entity.getGender() != null ? entity.getGender().name() : null);
        dto.setContactNumber(entity.getContactNumber());
        dto.setEmail(entity.getEmail());
        dto.setAddress(entity.getAddress());
        dto.setBloodType(entity.getBloodType());
        dto.setEmergencyContactName(entity.getEmergencyContactName());
        dto.setEmergencyContactPhone(entity.getEmergencyContactPhone());
        dto.setMedicalHistory(entity.getMedicalHistory());
        dto.setAllergies(entity.getAllergies());
        dto.setRegistrationDate(entity.getRegistrationDate());
        return dto;
    }
}
