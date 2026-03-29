package com.hospital.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class AdmissionDTO {
    private Long admissionId;
    private Long patientId;
    private Long roomId;
    private String roomNumber;
    private Long doctorId;
    private LocalDateTime admissionDate;
    private LocalDateTime dischargeDate;
    private String reason;
    private String status;
}
