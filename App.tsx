
import React, { useState, useEffect } from 'react';
import { AuthRole, Trip, Student } from './types';
import { storageService } from './services/storageService';
import AdminNavbar from './components/AdminNavbar';
import Login from './views/Login';
import AdminDashboard from './views/AdminDashboard';
import StudentManagement from './views/StudentManagement';
import ClientWizard from './views/ClientWizard';
import SuccessScreen from './views/SuccessScreen';

const App: React.FC = () => {
  const [role, setRole] = useState<AuthRole>(null);
  const [view, setView] = useState<'dashboard' | 'students' | 'client' | 'success'>('dashboard');
  const [activeTrip, setActiveTrip] = useState<Trip | null>(null);
  const [lastStudentName, setLastStudentName] = useState('');
  const [isSimulation, setIsSimulation] = useState(false);

  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#/c/')) {
        const shortId = hash.replace('#/c/', '');
        const trip = storageService.getTripByShortId(shortId);
        if (trip) {
          setActiveTrip(trip);
          setIsSimulation(false);
          setView('client');
        } else {
          alert('Link de viagem inválido ou expirado.');
          window.location.hash = '';
        }
      }
    };

    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  const handleLogin = (newRole: AuthRole) => {
    setRole(newRole);
    setView('dashboard');
  };

  const handleLogout = () => {
    setRole(null);
    setView('dashboard');
  };

  const handleStudentSuccess = (name: string) => {
    setLastStudentName(name);
    setView('success');
  };

  const handleSimulate = (trip: Trip) => {
    setActiveTrip(trip);
    setIsSimulation(true);
    setView('client');
  };

  // Na visualização de sucesso, permitimos rolagem natural e mantemos o ClientWizard para impressão
  if (view === 'success' && activeTrip) {
    return (
      <div className="min-h-screen bg-patitour-primary">
        <SuccessScreen 
          studentName={lastStudentName} 
          asaasLink={activeTrip.asaasLink} 
          onReset={() => setView('client')} 
        />
        {/* Mantém o componente oculto na tela mas visível para o motor de impressão */}
        <ClientWizard trip={activeTrip} onSuccess={() => {}} forceContractOnly />
      </div>
    );
  }

  if (view === 'client' && activeTrip) {
    return (
      <div className="relative">
        {isSimulation && (
          <div className="bg-amber-100 p-2 text-center text-xs font-black text-amber-800 sticky top-0 z-[100] no-print">
            MODO SIMULAÇÃO ATIVO • 
            <button onClick={() => { setView('dashboard'); setIsSimulation(false); }} className="ml-2 underline uppercase">Voltar ao Painel Admin</button>
          </div>
        )}
        <ClientWizard trip={activeTrip} onSuccess={handleStudentSuccess} />
      </div>
    );
  }

  if (!role) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <AdminNavbar role={role} onLogout={handleLogout} />
      
      <main className="flex-1 w-full">
        {view === 'dashboard' && (
          <AdminDashboard 
            role={role} 
            onViewTrip={(trip) => { setActiveTrip(trip); setView('students'); }} 
            onSimulate={handleSimulate}
          />
        )}
        
        {view === 'students' && activeTrip && (
          <StudentManagement 
            role={role}
            trip={activeTrip} 
            onBack={() => setView('dashboard')} 
          />
        )}
      </main>

      <footer className="no-print p-8 text-center text-[10px] text-gray-400 font-bold uppercase tracking-widest bg-gray-50">
        <div className="max-w-7xl mx-auto border-t border-gray-200 pt-6">
          Patitour Gestão v3.0 • Sistema de Automação de Contratos • © 2026
        </div>
      </footer>
    </div>
  );
};

export default App;
