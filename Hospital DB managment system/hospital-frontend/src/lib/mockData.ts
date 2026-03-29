import {
    Patient,
    Doctor,
    Appointment,
    VitalSign,
    MedicalHistory,
    Prescription
} from '../types';

// ============================================
// MOCK DATA - PATIENTS
// ============================================

const firstNames = ['John', 'Emma', 'Michael', 'Sophia', 'William', 'Olivia', 'James', 'Ava', 'Robert', 'Isabella'];
const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez'];
const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const;
const genders = ['Male', 'Female'] as const;

export const generateMockPatients = (count: number = 20): Patient[] => {
    const patients: Patient[] = [];

    for (let i = 1; i <= count; i++) {
        const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
        const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
        const gender = genders[Math.floor(Math.random() * genders.length)];

        // Random age between 1 and 90
        const age = Math.floor(Math.random() * 90) + 1;
        const birthYear = new Date().getFullYear() - age;
        const birthMonth = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
        const birthDay = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');

        patients.push({
            patientId: i,
            firstName,
            lastName,
            dateOfBirth: `${birthYear}-${birthMonth}-${birthDay}`,
            gender,
            contactNumber: `+1 ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`,
            email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@email.com`,
            address: `${Math.floor(Math.random() * 9000) + 1000} ${lastNames[Math.floor(Math.random() * lastNames.length)]} St, City, State ${Math.floor(Math.random() * 90000) + 10000}`,
            bloodType: bloodTypes[Math.floor(Math.random() * bloodTypes.length)],
            allergies: Math.random() > 0.5 ? ['Penicillin', 'Peanuts'][Math.floor(Math.random() * 2)] ? ['Penicillin'] : ['Peanuts'] : undefined,
            emergencyContactName: `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`,
            emergencyContactNumber: `+1 ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`,
            insuranceProvider: ['Blue Cross', 'Aetna', 'UnitedHealth', 'Cigna'][Math.floor(Math.random() * 4)],
            insurancePolicyNumber: `POL-${Math.floor(Math.random() * 100000)}`,
        });
    }

    return patients;
};

// ============================================
// MOCK DATA - DOCTORS
// ============================================

const specializations = [
    'Cardiology',
    'Neurology',
    'Orthopedics',
    'Pediatrics',
    'General Practice',
    'Dermatology',
    'Oncology',
    'Psychiatry',
    'Radiology',
    'Emergency Medicine'
];

export const generateMockDoctors = (count: number = 10): Doctor[] => {
    const doctors: Doctor[] = [];

    for (let i = 1; i <= count; i++) {
        const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
        const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];

        doctors.push({
            doctorId: i,
            firstName,
            lastName,
            specialization: specializations[Math.floor(Math.random() * specializations.length)],
            contactNumber: `+1 ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`,
            email: `dr.${firstName.toLowerCase()}.${lastName.toLowerCase()}@hospital.com`,
            licenseNumber: `MD-${Math.floor(Math.random() * 100000)}`,
            department: specializations[Math.floor(Math.random() * specializations.length)],
            yearsOfExperience: Math.floor(Math.random() * 30) + 1,
        });
    }

    return doctors;
};

// ============================================
// MOCK DATA - APPOINTMENTS
// ============================================

const reasons = [
    'Annual Checkup',
    'Follow-up Visit',
    'Vaccination',
    'Consultation',
    'Lab Results Review',
    'Prescription Refill',
    'Physical Examination',
    'Chronic Condition Management',
    'Injury Assessment',
    'Preventive Care'
];

export const generateMockAppointments = (
    patients: Patient[],
    doctors: Doctor[],
    count: number = 30
): Appointment[] => {
    const appointments: Appointment[] = [];

    for (let i = 1; i <= count; i++) {
        const patient = patients[Math.floor(Math.random() * patients.length)];
        const doctor = doctors[Math.floor(Math.random() * doctors.length)];

        // Generate random date within next 30 days or past 30 days
        const daysOffset = Math.floor(Math.random() * 60) - 30; // -30 to +30 days
        const appointmentDate = new Date();
        appointmentDate.setDate(appointmentDate.getDate() + daysOffset);

        const hour = Math.floor(Math.random() * 9) + 9; // 9 AM to 5 PM
        const minute = [0, 15, 30, 45][Math.floor(Math.random() * 4)];

        let status: 'Scheduled' | 'Completed' | 'Cancelled';
        if (daysOffset < 0) {
            // Past appointments
            status = Math.random() > 0.2 ? 'Completed' : 'Cancelled';
        } else {
            // Future appointments
            status = 'Scheduled';
        }

        appointments.push({
            appointmentId: i,
            patientId: patient.patientId,
            patientName: `${patient.firstName} ${patient.lastName}`,
            doctorId: doctor.doctorId,
            doctorName: `Dr. ${doctor.firstName} ${doctor.lastName}`,
            appointmentDate: appointmentDate.toISOString().split('T')[0],
            appointmentTime: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
            status,
            reason: reasons[Math.floor(Math.random() * reasons.length)],
            notes: Math.random() > 0.5 ? 'Patient requested morning appointment' : undefined,
        });
    }

    // Sort by date (most recent first)
    return appointments.sort((a, b) =>
        new Date(b.appointmentDate).getTime() - new Date(a.appointmentDate).getTime()
    );
};

// ============================================
// MOCK DATA - VITAL SIGNS
// ============================================

export const generateMockVitals = (patientId: number, days: number = 30): VitalSign[] => {
    const vitals: VitalSign[] = [];

    for (let i = 0; i < days; i++) {
        const date = new Date();
        date.setDate(date.getDate() - (days - i));

        // Generate realistic vital signs with some variation
        const baseHeartRate = 70 + Math.random() * 20;
        const baseSystolic = 120 + Math.random() * 20;
        const baseDiastolic = 80 + Math.random() * 10;
        const baseTemp = 36.5 + Math.random() * 1;

        vitals.push({
            patientId,
            recordedAt: date.toISOString(),
            bloodPressureSystolic: Math.round(baseSystolic),
            bloodPressureDiastolic: Math.round(baseDiastolic),
            heartRate: Math.round(baseHeartRate),
            temperature: Math.round(baseTemp * 10) / 10,
            respiratoryRate: Math.round(14 + Math.random() * 6),
            oxygenSaturation: Math.round(96 + Math.random() * 3),
            recordedBy: 'Nurse Johnson',
        });
    }

    return vitals;
};

// ============================================
// MOCK DATA - MEDICAL HISTORY
// ============================================

const diagnoses = [
    { name: 'Hypertension', code: 'I10', severity: 'Moderate' },
    { name: 'Type 2 Diabetes', code: 'E11.9', severity: 'Severe' },
    { name: 'Asthma', code: 'J45.9', severity: 'Mild' },
    { name: 'Seasonal Allergies', code: 'J30.1', severity: 'Mild' },
    { name: 'Migraine', code: 'G43.9', severity: 'Moderate' },
    { name: 'Arthritis', code: 'M19.90', severity: 'Moderate' },
    { name: 'GERD', code: 'K21.9', severity: 'Mild' },
    { name: 'Depression', code: 'F32.9', severity: 'Moderate' },
] as const;

export const generateMockHistory = (patientId: number, count: number = 5): MedicalHistory[] => {
    const history: MedicalHistory[] = [];

    for (let i = 0; i < count; i++) {
        const diagnosis = diagnoses[Math.floor(Math.random() * diagnoses.length)];
        const daysAgo = Math.floor(Math.random() * 365) + 30;
        const date = new Date();
        date.setDate(date.getDate() - daysAgo);

        history.push({
            historyId: i + 1,
            patientId,
            date: date.toISOString().split('T')[0],
            diagnosis: diagnosis.name,
            diagnosisCode: diagnosis.code,
            severity: diagnosis.severity as any,
            status: daysAgo > 180 ? 'Chronic' : 'Active',
            notes: `Diagnosed on ${date.toLocaleDateString()}. Regular monitoring required.`,
            treatingDoctorName: `Dr. ${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`,
        });
    }

    return history.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

// ============================================
// MOCK DATA - PRESCRIPTIONS
// ============================================

const medications = [
    { name: 'Lisinopril', dosage: '10mg', frequency: 'Once daily' },
    { name: 'Metformin', dosage: '500mg', frequency: 'Twice daily' },
    { name: 'Albuterol', dosage: '90mcg', frequency: 'As needed' },
    { name: 'Omeprazole', dosage: '20mg', frequency: 'Once daily' },
    { name: 'Atorvastatin', dosage: '40mg', frequency: 'Once daily at bedtime' },
    { name: 'Levothyroxine', dosage: '75mcg', frequency: 'Once daily on empty stomach' },
] as const;

export const generateMockPrescriptions = (patientId: number, doctorId: number, count: number = 3): Prescription[] => {
    const prescriptions: Prescription[] = [];

    for (let i = 0; i < count; i++) {
        const med = medications[Math.floor(Math.random() * medications.length)];
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - Math.floor(Math.random() * 90));

        const duration = ['7 days', '14 days', '30 days', '90 days'][Math.floor(Math.random() * 4)];
        const durationDays = parseInt(duration);
        const endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + durationDays);

        const isActive = endDate > new Date();

        prescriptions.push({
            prescriptionId: i + 1,
            patientId,
            doctorId,
            doctorName: `Dr. ${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`,
            medicationName: med.name,
            dosage: med.dosage,
            frequency: med.frequency,
            route: 'Oral',
            duration,
            startDate: startDate.toISOString().split('T')[0],
            endDate: endDate.toISOString().split('T')[0],
            status: isActive ? 'Active' : 'Completed',
            instructions: `Take ${med.frequency.toLowerCase()} with food.`,
            refillsRemaining: isActive ? Math.floor(Math.random() * 3) : 0,
        });
    }

    return prescriptions;
};

// ============================================
// SINGLETON INSTANCES
// ============================================

export const mockPatients = generateMockPatients(20);
export const mockDoctors = generateMockDoctors(10);
export const mockAppointments = generateMockAppointments(mockPatients, mockDoctors, 30);
