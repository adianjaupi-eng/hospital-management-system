package com.hospital.model.enums;

public enum Role {
    ADMIN("ADMIN"),
    DOCTOR("DOCTOR"), 
    PATIENT("PATIENT"),
    NURSE("NURSE"),
    RECEPTIONIST("RECEPTIONIST");
    
    private final String displayName;
    
    Role(String displayName) {
        this.displayName = displayName;
    }
    
    public String getDisplayName() {
        return displayName;
    }
}
