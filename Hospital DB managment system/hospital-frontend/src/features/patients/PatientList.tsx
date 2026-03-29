import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/axios';
import { Patient } from '../../types';
import { DataTable } from '../../components/tables/DataTable';
import { patientColumns } from '../../components/tables/columns/PatientColumns';
import { Button, SearchBar, Card, CardContent } from '../../components/ui';
import { Plus, Download } from 'lucide-react';

export const PatientList = () => {
    const [patients, setPatients] = useState<Patient[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetchPatients();
    }, []);

    const fetchPatients = async () => {
        try {
            setIsLoading(true);
            const response = await api.get<Patient[]>('/api/patients');
            setPatients(response.data);
        } catch (err) {
            setError('Failed to load patients');
            console.error('Error fetching patients:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const filteredPatients = patients.filter((patient) => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        return (
            patient.firstName?.toLowerCase().includes(query) ||
            patient.lastName?.toLowerCase().includes(query) ||
            patient.email?.toLowerCase().includes(query) ||
            patient.contactNumber?.includes(query)
        );
    });

    const handleRowClick = (patient: Patient) => {
        navigate(`/patients/${patient.patientId}`);
    };

    const handleExportCSV = () => {
        // Simple CSV export
        const headers = ['ID', 'First Name', 'Last Name', 'DOB', 'Gender', 'Contact', 'Email'];
        const rows = filteredPatients.map(p => [
            p.patientId,
            p.firstName,
            p.lastName,
            p.dateOfBirth,
            p.gender,
            p.contactNumber,
            p.email
        ]);

        const csv = [
            headers.join(','),
            ...rows.map(row => row.join(','))
        ].join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `patients-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-clinical-slate-900">Patients</h1>
                    <p className="text-clinical-slate-600 mt-1">
                        Manage and view all patient records
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <Button
                        variant="secondary"
                        icon={Download}
                        onClick={handleExportCSV}
                        disabled={filteredPatients.length === 0}
                    >
                        Export CSV
                    </Button>
                    <Button
                        variant="primary"
                        icon={Plus}
                        onClick={() => navigate('/patients/register')}
                    >
                        Add Patient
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
                            placeholder="Search by name, email, or phone..."
                            className="flex-1"
                        />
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
                        columns={patientColumns}
                        data={filteredPatients}
                        isLoading={isLoading}
                        pageSize={10}
                        onRowClick={handleRowClick}
                    />
                </CardContent>
            </Card>
        </div>
    );
};
