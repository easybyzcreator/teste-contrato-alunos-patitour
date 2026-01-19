
import React from 'react';
import { LOGO_URL, COLORS } from '../constants';

interface AdminNavbarProps {
  onLogout: () => void;
  role: 'admin' | 'assistant';
}

const AdminNavbar: React.FC<AdminNavbarProps> = ({ onLogout, role }) => {
  return (
    <nav className="bg-patitour-primary text-white shadow-lg no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-24"> {/* Aumentado de h-16 para h-24 */}
          <div className="flex items-center gap-4">
            <img src={LOGO_URL} alt="Patitour" className="h-14 brightness-0 invert" /> {/* Aumentado h-10 para h-14 */}
            <div className="hidden md:block">
              <span className="text-2xl font-black tracking-tight uppercase">GESTÃO PATITOUR</span>
            </div>
          </div>
          <div className="flex items-center gap-8">
            <div className="text-right hidden sm:block">
              <p className="text-[10px] opacity-70 uppercase font-black tracking-widest">Acesso Ativo</p>
              <p className="text-lg font-bold">{role === 'admin' ? 'Administrador' : 'Assistente'}</p>
            </div>
            <button
              onClick={onLogout}
              className="bg-white/10 hover:bg-white/20 px-6 py-3 rounded-xl text-sm font-black transition-all border border-white/10 uppercase tracking-widest"
            >
              Sair
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default AdminNavbar;
