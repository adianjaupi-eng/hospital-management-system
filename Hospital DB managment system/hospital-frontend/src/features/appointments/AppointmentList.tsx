import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/axios';
import { Appointment } from '../../types';
import { DataTable } from '../../components/tables/DataTable';
import { appointmentColumns } from '../../components/tables/columns/AppointmentColumns';
import { Button, SearchBar, Card, CardContent } from '../../components/ui';
import { Plus, Download } from 'lucide-react';

export const AppointmentList = () => {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const navigate = useNavigate();

    useEffect(() => {
        fetchAppointments();
    }, []);

    const fetchAppointments = async () => {
        try {
            setIsLoading(true);
            const response = await api.get<Appointment[]>('/api/appointments');
            setAppointments(response.data);
        } catch (err) {
            setError('Failed to load appointments');
            console.error('Error fetching appointments:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const filteredAppointments = appointments.filter((appointment) => {
        // Status filter
        if (statusFilter !== 'all' && appointment.status !== statusFilter) {
            return false;
        }

        // Search filter
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        return (
            appointment.patientName?.toLowerCase().includes(query) ||
            appointment.doctorName?.toLowerCase().includes(query) ||
            appointment.reason?.toLowerCase().includes(query)
        );
    });

    const handleRowClick = (appointment: Appointment) => {
        navigate(`/appointments/${appointment.appointmentId}`);
    };

    const handleExportCSV = () => {
        const headers = ['ID', 'Patient', 'Doctor', 'Date', 'Time', 'Reason', 'Status'];
        const rows = filteredAppointments.map(a => [
            a.appointmentId,
            a.patientName,
            a.doctorName,
            a.appointmentDate,
            a.appointmentTime,
            a.reason,
            a.status
        ]);

        const csv = [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
        ].join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `appointments-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-clinical-slate-900">Appointments</h1>
                    <p className="text-clinical-slate-600 mt-1">
                        Manage and schedule patient appointments
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <Button
                        variant="secondary"
                        icon={Download}
                        onClick={handleExportCSV}
                        disabled={filteredAppointments.length === 0}
                    >
                        Export CSV
                    </Button>
                    <Button
                        variant="primary"
                        icon={Plus}
                        onClick={() => navigate('/appointments/new')}
                    >
                        New Appointment
                    </Button>
                </div>
            </div>

            {/* Search and Filters */}
            <Card>
                <CardContent>
                    <div className="flex items-center gap-4">
                        <SearchBar
                            value={searchQuery}
                            onChange={setSearchQuery}
                            placeholder="Search by patient, doctor, or reason..."
                            className="flex-1"
                        />
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="input w-48"
                        >
                            <option value="all">All Statuses</option>
                            <option value="Scheduled">Scheduled</option>
                            <option value="Completed">Completed</option>
                            <option value="Cancelled">Cancelled</option>
                        </select>
                    </div>
                </CardContent>
            </Card>

            {/* Error State */}
            {error && (
                <div className="bg-status-error-bg border border-status-error-border text-status-error px-4 py-3 rounded-lg">
                    {error}
                </div>
            )}

            {/* Data Table */}
            <Card>
                <CardContent>
                    <DataTable
                        columns={appointmentColumns}
                        data={filteredAppointments}
                        isLoading={isLoading}
                        pageSize={10}
                        onRowClick={handleRowClick}
                    />
                </CardContent>
            </Card>
        </div>
    );
};
