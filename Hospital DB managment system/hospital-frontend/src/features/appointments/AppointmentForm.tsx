import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import api from '../../lib/axios';
import { Doctor } from '../../types';

// Schema Definition
const appointmentSchema = z.object({
    doctorId: z.string().min(1, 'Please select a doctor'),
    appointmentDate: z.string().min(1, 'Date is required'),
    appointmentTime: z.string().min(1, 'Time is required'),
    reason: z.string().min(3, 'Reason must be at least 3 characters'),
    notes: z.string().optional(),
});

type AppointmentFormData = z.infer<typeof appointmentSchema>;

interface Props {
    patientId: number;
    patientName?: string;
    onSuccess: () => void;
    onCancel: () => void;
}

export const AppointmentForm: React.FC<Props> = ({ patientId, patientName, onSuccess, onCancel }) => {
    const [doctors, setDoctors] = useState<Doctor[]>([]);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<AppointmentFormData>({
        resolver: zodResolver(appointmentSchema),
    });

    useEffect(() => {
        const fetchDoctors = async () => {
            try {
                const response = await api.get('/api/doctors');
                setDoctors(response.data);
            } catch (error) {
                console.error(error); // Log error for debugging
                toast.error('Failed to load doctors list');
            }
        };
        fetchDoctors();
    }, []);

    const onSubmit = async (data: AppointmentFormData) => {
        try {
            await api.post('/api/appointments', {
                ...data,
                patientId, // Shorthand property
                status: 'Scheduled'
            });
            toast.success('Appointment scheduled successfully!');
            onSuccess();
        } catch (error) {
            console.error(error);
            toast.error('Failed to schedule appointment');
        }
    };

    // FIX: Get today's date in LOCAL time (YYYY-MM-DD)
    const today = new Date().toLocaleDateString('en-CA');

    return (
        <div className="bg-white p-6 rounded-lg shadow-lg border border-blue-100">
            <h3 className="text-xl font-bold text-gray-800 mb-4">
                Schedule Appointment {patientName ? `for ${patientName}` : ''}
            </h3>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {/* Doctor Selection */}
                <div>
                    <label className="block text-sm font-medium text-gray-700">Select Doctor</label>
                    <select
                        {...register('doctorId')}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                    >
                        <option value="">-- Choose a Doctor --</option>
                        {doctors.map(doc => (
                            <option key={doc.doctorId} value={doc.doctorId}>
                                Dr. {doc.firstName} {doc.lastName} ({doc.specialization})
                            </option>
                        ))}
                    </select>
                    {errors.doctorId && <p className="text-red-500 text-sm mt-1">{errors.doctorId.message}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                    {/* Date */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Date</label>
                        <input
                            type="date"
                            {...register('appointmentDate')}
                            min={today} // Uses the corrected Local Time variable
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                        />
                        {errors.appointmentDate && <p className="text-red-500 text-sm mt-1">{errors.appointmentDate.message}</p>}
                    </div>

                    {/* Time */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Time</label>
                        <input
                            type="time"
                            {...register('appointmentTime')}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                        />
                        {errors.appointmentTime && <p className="text-red-500 text-sm mt-1">{errors.appointmentTime.message}</p>}
                    </div>
                </div>

                {/* Reason */}
                <div>
                    <label className="block text-sm font-medium text-gray-700">Reason for Visit</label>
                    <textarea
                        {...register('reason')}
                        rows={2}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                        placeholder="e.g. Regular Checkup, Fever, etc."
                    />
                    {errors.reason && <p className="text-red-500 text-sm mt-1">{errors.reason.message}</p>}
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end gap-3 pt-2">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
                    >
                        {isSubmitting ? 'Scheduling...' : 'Confirm Appointment'}
                    </button>
                </div>
            </form>
        </div>
    );
};