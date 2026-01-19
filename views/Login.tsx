
import React, { useState } from 'react';
import { LOGO_URL, COLORS } from '../constants';

interface LoginProps {
  onLogin: (role: 'admin' | 'assistant') => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === '1306') {
      onLogin('admin');
    } else if (password === '0711') {
      onLogin('assistant');
    } else {
      setError(true);
      setTimeout(() => setError(false), 2000);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-patitour-primary p-4 overflow-hidden relative">
      <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
      
      <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md z-10 animate-slide-up">
        <div className="flex justify-center mb-8">
          <img src={LOGO_URL} alt="Patitour" className="h-16" />
        </div>
        
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-2">Acesso Restrito</h1>
        <p className="text-center text-gray-500 mb-8">Digite sua senha para gerenciar o sistema</p>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Digite a senha..."
              className={`w-full px-4 py-3 rounded-xl border-2 transition-all outline-none text-center text-xl tracking-widest ${
                error ? 'border-red-500 bg-red-50' : 'border-gray-200 focus:border-patitour-primary'
              }`}
              autoFocus
            />
            {error && <p className="text-red-500 text-xs mt-2 text-center">Senha incorreta</p>}
          </div>
          
          <button
            type="submit"
            className="w-full bg-patitour-primary hover:bg-patitour-secondary text-white font-bold py-3 rounded-xl transition-all shadow-lg active:scale-95"
          >
            Entrar
          </button>
        </form>
        
        <div className="mt-8 pt-6 border-t border-gray-100 flex justify-between text-[10px] text-gray-400 uppercase tracking-widest">
          <span>v3.0 Premium</span>
          <span>© Patitour 2026</span>
        </div>
      </div>
    </div>
  );
};

export default Login;
