package com.hospital.repository;

import com.hospital.model.Patient;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PatientRepository extends JpaRepository<Patient, Long> {

    @Query("SELECT p FROM Patient p WHERE p.firstName LIKE %:query% OR p.lastName LIKE %:query% OR p.email LIKE %:query% OR p.contactNumber LIKE %:query%")
    Page<Patient> searchPatients(@Param("query") String query, Pageable pageable);

    @Query("SELECT p FROM Patient p WHERE p.firstName LIKE %:query% OR p.lastName LIKE %:query% OR p.email LIKE %:query% OR p.contactNumber LIKE %:query%")
    List<Patient> searchPatients(@Param("query") String query);

    Optional<Patient> findByEmail(String email);

    @Query("SELECT p FROM Patient p WHERE p.patientId = (SELECT u.associatedId FROM User u WHERE u.userId = :userId AND u.associatedType = 'PATIENT')")
    Optional<Patient> findByUserUserId(@Param("userId") Long userId);

    @Query("SELECT CASE WHEN COUNT(a) > 0 THEN true ELSE false END FROM Appointment a WHERE a.patient.patientId = :patientId AND a.status != 'CANCELLED'")
    boolean hasActiveAppointments(@Param("patientId") Long patientId);
}
