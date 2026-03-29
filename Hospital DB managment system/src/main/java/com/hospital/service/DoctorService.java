package com.hospital.service;

import com.hospital.dto.DoctorDTO;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.model.Doctor;
import com.hospital.repository.DoctorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DoctorService {

    private final DoctorRepository doctorRepository;

    public List<DoctorDTO> getAllDoctors() {
        return doctorRepository.findAll().stream()
                .map(this::mapEntityToDto)
                .collect(Collectors.toList());
    }

    public DoctorDTO getDoctorById(Long id) {
        if (id == null)
            throw new IllegalArgumentException("ID cannot be null");
        Doctor doctor = doctorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with id: " + id));
        return mapEntityToDto(doctor);
    }

    public List<DoctorDTO> getDoctorsBySpecialization(String specialization) {
        return doctorRepository.findBySpecialization(specialization).stream()
                .map(this::mapEntityToDto)
                .collect(Collectors.toList());
    }

    private DoctorDTO mapEntityToDto(Doctor entity) {
        DoctorDTO dto = new DoctorDTO();
        dto.setDoctorId(entity.getDoctorId());
        dto.setFirstName(entity.getFirstName());
        dto.setLastName(entity.getLastName());
        dto.setSpecialization(entity.getSpecialization());
        dto.setLicenseNumber(entity.getLicenseNumber());
        dto.setContactNumber(entity.getContactNumber());
        dto.setEmail(entity.getEmail());
        if (entity.getDepartment() != null) {
            dto.setDepartmentId(entity.getDepartment().getDepartmentId());
            dto.setDepartmentName(entity.getDepartment().getDepartmentName());
        }
        return dto;
    }
}
