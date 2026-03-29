// ============================================
// AUTHENTICATION & USER TYPES
// ============================================

export interface User {
    userId: number;
    username: string;
    email: string;
    role: 'ADMIN' | 'DOCTOR' | 'NURSE' | 'RECEPTIONIST';
    firstName?: string;
    lastName?: string;
}

export interface AuthResponse {
    token: string;
    user: User;
}

export interface LoginRequest {
    username: string;
    password: string;
}

// ============================================
// PATIENT TYPES
// ============================================

export interface Patient {
    patientId: number;
    firstName: string;
    lastName: string;
    dateOfBirth: string; // ISO date string
    gender: 'Male' | 'Female' | 'Other';
    contactNumber: string;
    email: string;
    address?: string;
    bloodType?: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
    allergies?: string[];
    emergencyContactName?: string;
    emergencyContactNumber?: string;
    insuranceProvider?: string;
    insurancePolicyNumber?: string;
    createdAt?: string;
    updatedAt?: string;
}

// ============================================
// DOCTOR TYPES
// ============================================

export interface Doctor {
    doctorId: number;
    firstName: string;
    lastName: string;
    specialization: string;
    contactNumber: string;
    email: string;
    licenseNumber?: string;
    department?: string;
    yearsOfExperience?: number;
    availability?: string;
}

// ============================================
// APPOINTMENT TYPES
// ============================================

export interface Appointment {
    appointmentId: number;
    patientId: number;
    patientName: string;
    doctorId: number;
    doctorName: string;
    appointmentDate: string; // ISO date string
    appointmentTime: string; // HH:mm format
    status: 'Scheduled' | 'Completed' | 'Cancelled';
    reason: string;
    notes?: string;
    createdAt?: string;
}

// ============================================
// VITAL SIGNS TYPES
// ============================================

export interface VitalSign {
    vitalId?: number;
    patientId: number;
    recordedAt: string; // ISO datetime string
    bloodPressureSystolic: number; // mmHg
    bloodPressureDiastolic: number; // mmHg
    heartRate: number; // bpm
    temperature: number; // Celsius
    respiratoryRate: number; // breaths per minute
    oxygenSaturation: number; // percentage (SpO2)
    weight?: number; // kg
    height?: number; // cm
    bmi?: number;
    recordedBy?: string; // Nurse/Doctor name
}

// ============================================
// MEDICAL HISTORY TYPES
// ============================================

export interface MedicalHistory {
    historyId: number;
    patientId: number;
    date: string; // ISO date string
    diagnosis: string;
    diagnosisCode?: string; // ICD-10 code
    severity: 'Mild' | 'Moderate' | 'Severe' | 'Critical';
    status: 'Active' | 'Resolved' | 'Chronic';
    notes?: string;
    treatingDoctorId?: number;
    treatingDoctorName?: string;
}

// ============================================
// PRESCRIPTION TYPES
// ============================================

export interface Prescription {
    prescriptionId: number;
    patientId: number;
    doctorId: number;
    doctorName: string;
    medicationName: string;
    dosage: string; // e.g., "500mg"
    frequency: string; // e.g., "Twice daily"
    route: 'Oral' | 'Injection' | 'Topical' | 'Inhalation' | 'IV';
    duration: string; // e.g., "7 days", "2 weeks"
    startDate: string; // ISO date
    endDate?: string; // ISO date
    status: 'Active' | 'Completed' | 'Discontinued';
    instructions?: string;
    refillsRemaining?: number;
}

// ============================================
// LAB RESULTS TYPES
// ============================================

export interface LabResult {
    labId: number;
    patientId: number;
    testName: string;
    testDate: string; // ISO date
    result: string;
    unit?: string;
    referenceRange?: string;
    status: 'Pending' | 'Completed' | 'Abnormal';
    orderedBy?: string;
    notes?: string;
}

// ============================================
// BILLING TYPES
// ============================================

export interface Billing {
    billId: number;
    patientId: number;
    patientName: string;
    appointmentId?: number;
    billDate: string; // ISO date
    amount: number;
    status: 'Pending' | 'Paid' | 'Overdue';
    paymentMethod?: 'Cash' | 'Card' | 'Insurance';
    description?: string;
}

// ============================================
// DEPARTMENT TYPES
// ============================================

export interface Department {
    departmentId: number;
    departmentName: string;
    headDoctorId?: number;
    headDoctorName?: string;
    location?: string;
    contactNumber?: string;
}

// ============================================
// CHART DATA TYPES (for Recharts)
// ============================================

export interface VitalChartData {
    timestamp: string; // ISO datetime or formatted label
    heartRate: number;
    systolic: number;
    diastolic: number;
    temperature: number;
    spo2: number;
}

export interface TrendData {
    date: string;
    value: number;
    label?: string;
}

// ============================================
// SEARCH TYPES
// ============================================

export interface SearchResult {
    type: 'patient' | 'doctor' | 'appointment';
    id: number;
    primaryText: string;
    secondaryText?: string;
    metadata?: Record<string, any>;
}

// ============================================
// PAGINATION TYPES
// ============================================

export interface PaginatedResponse<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    size: number;
    number: number; // current page
}

// ============================================
// FILTER & SORT TYPES
// ============================================

export interface TableFilters {
    search?: string;
    status?: string;
    dateFrom?: string;
    dateTo?: string;
    gender?: string;
    department?: string;
}

export interface SortConfig {
    field: string;
    direction: 'asc' | 'desc';
}
