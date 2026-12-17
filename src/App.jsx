import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { MatriculaAuthProvider, useMatriculaAuth } from '@/lib/MatriculaAuthContext';
import { configurado } from '@/lib/supabase';
import PageNotFound from './lib/PageNotFound';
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

const Girando = () => (<div className="fixed inset-0 flex items-center justify-center"><div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div></div>);

const AuthenticatedApp = () => {
  const { currentUser, carregando } = useMatriculaAuth();
  if (carregando) return <Girando />;
  if (!currentUser) return <MatriculaLogin />;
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

function SemConfiguracao() {
  return (<div className="min-h-screen flex items-center justify-center p-6"><div className="max-w-md text-center space-y-2"><h1 className="text-lg font-bold">Configuração pendente</h1><p className="text-sm text-muted-foreground">Faltam VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no arquivo .env. Veja o README.</p></div></div>);
}

function App() {
  if (!configurado) return <SemConfiguracao />;
  return (
    <MatriculaAuthProvider><QueryClientProvider client={queryClientInstance}><Router><AuthenticatedApp /></Router><Toaster /></QueryClientProvider></MatriculaAuthProvider>
  );
}
export default App;
