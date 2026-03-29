package com.hospital.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class DoctorDTO {
    private Long doctorId;

    @NotBlank(message = "First name is required")
    private String firstName;

    @NotBlank(message = "Last name is required")
    private String lastName;

    private String specialization;

    @NotBlank(message = "License number is required")
    private String licenseNumber;

    private String contactNumber;

    @Email
    private String email;

    private Long departmentId;
    private String departmentName;
}
