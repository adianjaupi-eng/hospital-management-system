import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '../ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Input } from '../ui/Input';
import { Label } from '../ui/Label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/Select';
import { Textarea } from '../ui/Textarea';
import { Calendar, Clock, User, Stethoscope, AlertCircle } from 'lucide-react';

const appointmentSchema = z.object({
  patientId: z.string().min(1, 'Patient is required'),
  doctorId: z.string().min(1, 'Doctor is required'),
  appointmentDate: z.string().min(1, 'Date is required'),
  appointmentTime: z.string().min(1, 'Time is required'),
  reason: z.string().min(5, 'Reason must be at least 5 characters'),
  notes: z.string().optional(),
});

type AppointmentFormData = z.infer<typeof appointmentSchema>;

interface Doctor {
  id: string;
  name: string;
  specialization: string;
  availableFrom: string;
  availableTo: string;
}

interface Patient {
  id: string;
  name: string;
  email: string;
  phone: string;
}

interface BookAppointmentFormProps {
  onSubmit: (data: AppointmentFormData) => Promise<void>;
  doctors: Doctor[];
  patients: Patient[];
  isLoading?: boolean;
}

export const BookAppointmentForm: React.FC<BookAppointmentFormProps> = ({
  onSubmit,
  doctors,
  patients,
  isLoading = false
}) => {
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset
  } = useForm<AppointmentFormData>({
    resolver: zodResolver(appointmentSchema),
  });

  const watchedDoctorId = watch('doctorId');
  const watchedDate = watch('appointmentDate');

  useEffect(() => {
    if (watchedDoctorId) {
      const doctor = doctors.find(d => d.id === watchedDoctorId);
      setSelectedDoctor(doctor || null);
    }
  }, [watchedDoctorId, doctors]);

  useEffect(() => {
    if (selectedDoctor && watchedDate) {
      // Generate available time slots based on doctor's working hours
      generateAvailableSlots(selectedDoctor, watchedDate);
    }
  }, [selectedDoctor, watchedDate]);

  const generateAvailableSlots = (doctor: Doctor, date: string) => {
    const slots: string[] = [];
    const startTime = new Date(`2000-01-01T${doctor.availableFrom}`);
    const endTime = new Date(`2000-01-01T${doctor.availableTo}`);
    
    const currentTime = new Date(startTime);
    while (currentTime < endTime) {
      slots.push(currentTime.toTimeString().slice(0, 5));
      currentTime.setMinutes(currentTime.getMinutes() + 30); // 30-minute slots
    }
    
    setAvailableSlots(slots);
  };

  const onFormSubmit = async (data: AppointmentFormData) => {
    try {
      await onSubmit(data);
      reset();
      setAvailableSlots([]);
      setSelectedDoctor(null);
      setSelectedDate('');
    } catch (error) {
      console.error('Error booking appointment:', error);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          Book New Appointment
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
          {/* Patient Selection */}
          <div className="space-y-2">
            <Label htmlFor="patientId" className="flex items-center gap-2">
              <User className="w-4 h-4" />
              Patient *
            </Label>
            <Select onValueChange={(value) => setValue('patientId', value)}>
              <SelectTrigger className={errors.patientId ? 'border-red-500' : ''}>
                <SelectValue placeholder="Select a patient" />
              </SelectTrigger>
              <SelectContent>
                {patients.map((patient) => (
                  <SelectItem key={patient.id} value={patient.id}>
                    {patient.name} - {patient.email}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.patientId && (
              <p className="text-sm text-red-500 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.patientId.message}
              </p>
            )}
          </div>

          {/* Doctor Selection */}
          <div className="space-y-2">
            <Label htmlFor="doctorId" className="flex items-center gap-2">
              <Stethoscope className="w-4 h-4" />
              Doctor *
            </Label>
            <Select onValueChange={(value) => setValue('doctorId', value)}>
              <SelectTrigger className={errors.doctorId ? 'border-red-500' : ''}>
                <SelectValue placeholder="Select a doctor" />
              </SelectTrigger>
              <SelectContent>
                {doctors.map((doctor) => (
                  <SelectItem key={doctor.id} value={doctor.id}>
                    Dr. {doctor.name} - {doctor.specialization}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.doctorId && (
              <p className="text-sm text-red-500 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.doctorId.message}
              </p>
            )}
            {selectedDoctor && (
              <p className="text-sm text-gray-600">
                Available: {selectedDoctor.availableFrom} - {selectedDoctor.availableTo}
              </p>
            )}
          </div>

          {/* Date Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="appointmentDate" className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Date *
              </Label>
              <Input
                type="date"
                min={today}
                {...register('appointmentDate')}
                className={errors.appointmentDate ? 'border-red-500' : ''}
              />
              {errors.appointmentDate && (
                <p className="text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.appointmentDate.message}
                </p>
              )}
            </div>

            {/* Time Selection */}
            <div className="space-y-2">
              <Label htmlFor="appointmentTime" className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Time *
              </Label>
              {availableSlots.length > 0 ? (
                <Select onValueChange={(value) => setValue('appointmentTime', value)}>
                  <SelectTrigger className={errors.appointmentTime ? 'border-red-500' : ''}>
                    <SelectValue placeholder="Select time slot" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableSlots.map((slot) => (
                      <SelectItem key={slot} value={slot}>
                        {slot}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <Input
                  type="time"
                  {...register('appointmentTime')}
                  className={errors.appointmentTime ? 'border-red-500' : ''}
                  placeholder="Select time"
                />
              )}
              {errors.appointmentTime && (
                <p className="text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.appointmentTime.message}
                </p>
              )}
            </div>
          </div>

          {/* Reason for Visit */}
          <div className="space-y-2">
            <Label htmlFor="reason">Reason for Visit *</Label>
            <Textarea
              placeholder="Please describe the reason for this appointment..."
              rows={3}
              {...register('reason')}
              className={errors.reason ? 'border-red-500' : ''}
            />
            {errors.reason && (
              <p className="text-sm text-red-500 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.reason.message}
              </p>
            )}
          </div>

          {/* Additional Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Additional Notes (Optional)</Label>
            <Textarea
              placeholder="Any additional information or special requirements..."
              rows={2}
              {...register('notes')}
            />
          </div>

          {/* Submit Button */}
          <div className="flex justify-end space-x-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => reset()}
              disabled={isLoading}
            >
              Clear Form
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="min-w-[120px]"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Booking...
                </div>
              ) : (
                'Book Appointment'
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};
