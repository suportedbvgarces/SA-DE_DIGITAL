import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { MatriculaAuthProvider, useMatriculaAuth } from '@/lib/MatriculaAuthContext';
import { PasswordProvider } from '@/lib/PasswordContext';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import AppLayout from '@/components/layout/AppLayout';
import MatriculaLogin from '@/pages/MatriculaLogin';
import Dashboard from '@/pages/Dashboard';
import Patients from '@/pages/Patients';
import Appointments from '@/pages/Appointments';
import MedicalRecords from '@/pages/MedicalRecords';
import Professionals from '@/pages/Professionals';
import HealthUnits from '@/pages/HealthUnits';
import Medications from '@/pages/Medications';
import Reports from '@/pages/Reports';
import Settings from '@/pages/Settings';
import ChangePassword from '@/pages/ChangePassword';
import ForcePasswordChange from '@/pages/ForcePasswordChange';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();
  const { currentUser, locked } = useMatriculaAuth();
  if (isLoadingPublicSettings || isLoadingAuth) return (<div className="fixed inset-0 flex items-center justify-center"><div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div></div>);
  if (authError) {
    if (authError.type === 'user_not_registered') return <UserNotRegisteredError />;
    else if (authError.type === 'auth_required') { navigateToLogin(); return null; }
  }
  if (!currentUser) return <MatriculaLogin />;
  if (locked) return <MatriculaLogin lockMode />;
  if (currentUser.mustChangePassword) return <ForcePasswordChange />;
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/patients" element={<Patients />} />
        <Route path="/appointments" element={<Appointments />} />
        <Route path="/medical-records" element={<MedicalRecords />} />
        <Route path="/professionals" element={<Professionals />} />
        <Route path="/health-units" element={<HealthUnits />} />
        <Route path="/medications" element={<Medications />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/change-password" element={<ChangePassword />} />
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};
function App() {
  return (
    <AuthProvider><MatriculaAuthProvider><PasswordProvider><QueryClientProvider client={queryClientInstance}><Router><AuthenticatedApp /></Router><Toaster /></QueryClientProvider></PasswordProvider></MatriculaAuthProvider></AuthProvider>
  );
}
export default App;
