import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/src/context/AuthContext';
import { Sidebar } from '@/src/components/layout/Sidebar';
import { Toaster } from '@/components/ui/sonner';
import { AuthPage } from '@/src/pages/Auth';
import { Dashboard } from '@/src/pages/Dashboard';
import { ProjectsPage } from '@/src/pages/Projects';
import { EmployeesPage } from '@/src/pages/Employees';
import { TasksPage } from '@/src/pages/Tasks';
import { CRMPage } from '@/src/pages/CRM';
import { CalendarPage } from '@/src/pages/Calendar';
import { ContractsPage } from '@/src/pages/Contracts';
import { SettingsPage } from '@/src/pages/Settings';
import { Maintenance } from '@/src/pages/Maintenance';
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Languages } from 'lucide-react';
import { TooltipProvider } from '@/components/ui/tooltip';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { firebaseUser, loading } = useAuth();
  
  if (loading) return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-[#0f172a] gap-6">
      <div className="relative w-20 h-20">
        <div className="absolute inset-0 rounded-3xl border-4 border-blue-500/20 border-t-blue-500 animate-spin" />
        <div className="absolute inset-4 rounded-2xl border-4 border-indigo-500/20 border-b-indigo-500 animate-[spin_3s_linear_infinite]" />
      </div>
      <p className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em] font-mono animate-pulse">Authenticating...</p>
    </div>
  );
  
  if (!firebaseUser) return <Navigate to="/auth" />;
  
  return <>{children}</>;
}

function Layout({ isRTL, setIsRTL }: { isRTL: boolean; setIsRTL: (v: boolean) => void }) {
  return (
    <div className="flex h-screen p-4 gap-4 overflow-hidden" dir={isRTL ? 'rtl' : 'ltr'}>
      <Sidebar isRTL={isRTL} />
      <main className="flex-1 flex flex-col gap-4 overflow-hidden">
        <header className="h-16 glass rounded-3xl flex items-center justify-between px-6 shrink-0">
          <div className="flex items-center gap-4">
            <h2 className="text-sm font-bold text-white/90 uppercase tracking-widest">
              {isRTL ? 'لوحة التحكم' : 'Platform'}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setIsRTL(!isRTL)}
              className="gap-2 glass-hover rounded-xl text-white/70"
            >
              <Languages className="w-4 h-4" />
              {isRTL ? 'English' : 'العربية'}
            </Button>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto scroll-smooth pr-2">
          <Routes>
            <Route path="/dashboard" element={<Dashboard isRTL={isRTL} />} />
            <Route path="/projects" element={<ProjectsPage isRTL={isRTL} />} />
            <Route path="/employees" element={<EmployeesPage isRTL={isRTL} />} />
            <Route path="/tasks" element={<TasksPage isRTL={isRTL} />} />
            <Route path="/crm" element={<CRMPage isRTL={isRTL} />} />
            <Route path="/calendar" element={<CalendarPage isRTL={isRTL} />} />
            <Route path="/contracts" element={<ContractsPage isRTL={isRTL} />} />
            <Route path="/settings" element={<SettingsPage isRTL={isRTL} />} />
            <Route path="/maintenance" element={<Maintenance isRTL={isRTL} />} />
            <Route path="*" element={<Navigate to="/dashboard" />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  const [isRTL, setIsRTL] = useState(false);

  return (
    <AuthProvider>
      <TooltipProvider>
        <Router>
          <Routes>
            <Route path="/auth" element={<AuthPage isRTL={isRTL} />} />
            <Route path="/*" element={
              <ProtectedRoute>
                <Layout isRTL={isRTL} setIsRTL={setIsRTL} />
              </ProtectedRoute>
            } />
          </Routes>
          <Toaster position={isRTL ? 'bottom-left' : 'bottom-right'} />
        </Router>
      </TooltipProvider>
    </AuthProvider>
  );
}
