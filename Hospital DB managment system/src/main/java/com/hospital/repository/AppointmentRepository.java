package com.hospital.repository;

import com.hospital.model.Appointment;
import com.hospital.model.enums.AppointmentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;

import java.time.LocalTime;
import java.util.List;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

        List<Appointment> findByDoctorDoctorIdAndAppointmentDate(Long doctorId, LocalDate appointmentDate);

        Page<Appointment> findByDoctorDoctorIdAndAppointmentDate(Long doctorId, LocalDate appointmentDate,
                        Pageable pageable);

        List<Appointment> findByPatientPatientId(Long patientId);

        Page<Appointment> findByPatientPatientId(Long patientId, Pageable pageable);

        Page<Appointment> findByPatientPatientIdAndStatus(Long patientId, AppointmentStatus status, Pageable pageable);

        List<Appointment> findByDoctorDoctorId(Long doctorId);

        Page<Appointment> findByDoctorDoctorId(Long doctorId, Pageable pageable);

        Page<Appointment> findByDoctorDoctorIdAndStatus(Long doctorId, AppointmentStatus status, Pageable pageable);

        Page<Appointment> findByAppointmentDateBetween(LocalDate startDate, LocalDate endDate, Pageable pageable);

        Page<Appointment> findByAppointmentDateBetweenAndStatus(LocalDate startDate, LocalDate endDate,
                        AppointmentStatus status, Pageable pageable);

        List<Appointment> findByStatus(AppointmentStatus status);

        Page<Appointment> findByStatus(AppointmentStatus status, Pageable pageable);

        @Query("SELECT a FROM Appointment a WHERE a.appointmentDate = :date AND a.status != :cancelledStatus")
        List<Appointment> findByAppointmentDateAndStatusNot(@Param("date") LocalDate date,
                        @Param("cancelledStatus") AppointmentStatus cancelledStatus);

        @Query("SELECT COUNT(a) FROM Appointment a WHERE a.doctor.doctorId = :doctorId AND a.appointmentDate = :date AND a.status != :cancelledStatus")
        long countByDoctorIdAndDateAndStatusNot(@Param("doctorId") Long doctorId, @Param("date") LocalDate date,
                        @Param("cancelledStatus") AppointmentStatus cancelledStatus);

        @Query("SELECT a FROM Appointment a WHERE a.patient.patientId = :patientId AND a.appointmentDate >= :date ORDER BY a.appointmentDate, a.appointmentTime")
        List<Appointment> findUpcomingAppointmentsByPatient(@Param("patientId") Long patientId,
                        @Param("date") LocalDate date);

        @Query("SELECT a FROM Appointment a WHERE a.doctor.doctorId = :doctorId AND a.appointmentDate >= :date ORDER BY a.appointmentDate, a.appointmentTime")
        List<Appointment> findUpcomingAppointmentsByDoctor(@Param("doctorId") Long doctorId,
                        @Param("date") LocalDate date);

        @Query("SELECT COUNT(a) > 0 FROM Appointment a WHERE a.patient.patientId = :patientId " +
                        "AND a.doctor.doctorId = :doctorId AND a.appointmentDate = :date " +
                        "AND a.appointmentTime = :time AND a.status != :status")
        boolean existsByParams(@Param("patientId") Long patientId,
                        @Param("doctorId") Long doctorId,
                        @Param("date") LocalDate date,
                        @Param("time") LocalTime time,
                        @Param("status") AppointmentStatus status);
}
