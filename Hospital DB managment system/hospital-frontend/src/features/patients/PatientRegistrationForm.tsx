import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import api from '../../lib/axios';
import toast from 'react-hot-toast';
import { AppointmentForm } from '../appointments/AppointmentForm';

const patientSchema = z.object({
    firstName: z.string().min(2, 'First name is required'),
    lastName: z.string().min(2, 'Last name is required'),
    email: z.string().email('Invalid email address'),
    contactNumber: z.string().min(10, 'Valid contact number is required'),
    dateOfBirth: z.string().refine((date) => new Date(date).toString() !== 'Invalid Date', {
        message: 'Valid date is required',
    }),
    gender: z.enum(['Male', 'Female', 'Other'], {
        errorMap: () => ({ message: 'Please select a gender' }),
    }),
    address: z.string().min(5, 'Address is required'),
});

type PatientFormData = z.infer<typeof patientSchema>;

export const PatientRegistrationForm = () => {
    // State to track registered patient for onboarding flow
    const [registeredPatient, setRegisteredPatient] = useState<{ id: number; name: string } | null>(null);
    const [showAppointmentForm, setShowAppointmentForm] = useState(false);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<PatientFormData>({
        resolver: zodResolver(patientSchema),
    });

    const onSubmit = async (data: PatientFormData) => {
        try {
            const response = await api.post('/api/patients', data);
            toast.success('Patient registered successfully!');

            // Capture the new patient ID and Name
            // Assuming backend returns the created Patient object with 'patientId'
            const newPatient = response.data;
            setRegisteredPatient({
                id: newPatient.patientId,
                name: `${newPatient.firstName} ${newPatient.lastName}`
            });

            reset();
        } catch (error) {
            console.error('Registration failed:', error);
            toast.error('Failed to register patient. Please try again.');
        }
    };

    const handleResetFlow = () => {
        setRegisteredPatient(null);
        setShowAppointmentForm(false);
    };

    if (registeredPatient) {
        return (
            <div className="max-w-2xl mx-auto space-y-6">
                <div className="bg-green-50 border border-green-200 p-6 rounded-lg text-center">
                    <div className="text-green-600 text-5xl mb-4">✓</div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Registration Complete!</h2>
                    <p className="text-gray-600 mb-6">
                        Patient <strong>{registeredPatient.name}</strong> has been added to the system.
                    </p>

                    {!showAppointmentForm ? (
                        <div className="flex justify-center gap-4">
                            <button
                                onClick={handleResetFlow}
                                className="px-4 py-2 text-gray-600 hover:bg-white hover:text-gray-800 transition-colors"
                            >
                                Register Another Patient
                            </button>
                            <button
                                onClick={() => setShowAppointmentForm(true)}
                                className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 shadow-md transition-colors"
                            >
                                Schedule Appointment Now
                            </button>
                        </div>
                    ) : (
                        <AppointmentForm
                            patientId={registeredPatient.id}
                            patientName={registeredPatient.name}
                            onSuccess={() => {
                                handleResetFlow(); // Or redirect to dashboard/appointments
                                toast.success("Onboarding complete!");
                            }}
                            onCancel={() => setShowAppointmentForm(false)}
                        />
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white p-6 rounded-lg shadow-md max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Register New Patient</h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* First Name */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">First Name</label>
                        <input
                            {...register('firstName')}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                        />
                        {errors.firstName && <p className="text-red-500 text-sm mt-1">{errors.firstName.message}</p>}
                    </div>

                    {/* Last Name */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Last Name</label>
                        <input
                            {...register('lastName')}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                        />
                        {errors.lastName && <p className="text-red-500 text-sm mt-1">{errors.lastName.message}</p>}
                    </div>

                    {/* Mobile */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Contact Number</label>
                        <input
                            {...register('contactNumber')}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                        />
                        {errors.contactNumber && <p className="text-red-500 text-sm mt-1">{errors.contactNumber.message}</p>}
                    </div>

                    {/* Email */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Email</label>
                        <input
                            type="email"
                            {...register('email')}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                        />
                        {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
                    </div>

                    {/* DOB */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Date of Birth</label>
                        <input
                            type="date"
                            {...register('dateOfBirth')}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                        />
                        {errors.dateOfBirth && <p className="text-red-500 text-sm mt-1">{errors.dateOfBirth.message}</p>}
                    </div>

                    {/* Gender */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Gender</label>
                        <select
                            {...register('gender')}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                        >
                            <option value="">Select Gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                        </select>
                        {errors.gender && <p className="text-red-500 text-sm mt-1">{errors.gender.message}</p>}
                    </div>
                </div>

                {/* Address */}
                <div>
                    <label className="block text-sm font-medium text-gray-700">Address</label>
                    <textarea
                        {...register('address')}
                        rows={3}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                    />
                    {errors.address && <p className="text-red-500 text-sm mt-1">{errors.address.message}</p>}
                </div>

                {/* Submit Button */}
                <div className="flex justify-end">
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
                    >
                        {isSubmitting ? 'Registering...' : 'Register Patient'}
                    </button>
                </div>
            </form>
        </div>
    );
};
