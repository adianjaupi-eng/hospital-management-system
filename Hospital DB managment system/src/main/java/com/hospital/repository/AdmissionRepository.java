package com.hospital.repository;

import java.util.List;

import com.hospital.model.Admission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AdmissionRepository extends JpaRepository<Admission, Long> {
    List<Admission> findByPatientPatientId(Long patientId);

    List<Admission> findByStatus(String status);

    List<Admission> findByRoomRoomId(Long roomId);
}
