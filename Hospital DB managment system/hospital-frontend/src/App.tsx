import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Layout } from './components/Layout/Layout';
import { Dashboard } from './features/dashboard/Dashboard';
import { PatientList } from './features/patients/PatientList';
import { PatientRegistrationForm } from './features/patients/PatientRegistrationForm';
import { AppointmentList } from './features/appointments/AppointmentList';
import { DoctorList } from './features/doctors/DoctorList';
import { BillingList } from './features/billing/BillingList';
import { LoginPage } from './features/auth/LoginPage';
import { Toaster } from 'react-hot-toast';

const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
    const { isAuthenticated } = useAuth();
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }
    return children;
};

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Toaster position="top-right" />
                <Routes>
                    <Route path="/login" element={<LoginPage />} />

                    <Route path="/" element={
                        <ProtectedRoute>
                            <Layout />
                        </ProtectedRoute>
                    }>
                        <Route index element={<Dashboard />} />
                        <Route path="patients" element={<PatientList />} />
                        <Route path="patients/register" element={<PatientRegistrationForm />} />
                        <Route path="appointments" element={<AppointmentList />} />
                        <Route path="doctors" element={<DoctorList />} />
                        <Route path="billing" element={<BillingList />} />
                    </Route>
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;
