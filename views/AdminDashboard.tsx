
import React, { useState, useEffect } from 'react';
import { Trip, Student } from '../types';
import { storageService } from '../services/storageService';
import { COLORS, LOGO_URL } from '../constants';
import { parseDateForSort } from '../utils';
import TripForm from './TripForm';
import QRGenerator from '../components/QRGenerator';

interface AdminDashboardProps {
  role: 'admin' | 'assistant';
  onViewTrip: (trip: Trip) => void;
  onSimulate: (trip: Trip) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ role, onViewTrip, onSimulate }) => {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingTrip, setEditingTrip] = useState<Trip | undefined>(undefined);
  const [yearFilter, setYearFilter] = useState('2026');
  const [studentSearch, setStudentSearch] = useState('');
  const [isSearchingStudents, setIsSearchingStudents] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    // Ordenação cronológica rigorosa (Data mais próxima primeiro)
    const allTrips = storageService.getTrips().sort((a, b) => {
      const dateA = parseDateForSort(a.date);
      const dateB = parseDateForSort(b.date);
      return dateA.getTime() - dateB.getTime();
    });
    setTrips(allTrips);
    setStudents(storageService.getStudents());
  };

  const filteredTrips = trips.filter(t => t.date.includes(yearFilter));

  const foundStudents = studentSearch 
    ? students.filter(s => 
        s.name.toLowerCase().includes(studentSearch.toLowerCase()) || 
        s.guardianLegal.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
        s.cpf.includes(studentSearch)
      )
    : [];

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta viagem? Todos os alunos inscritos serão removidos.')) {
      storageService.deleteTrip(id);
      loadData();
    }
  };

  const handleEdit = (trip: Trip) => {
    setEditingTrip(trip);
    setShowForm(true);
  };

  const handleCreate = () => {
    setEditingTrip(undefined);
    setShowForm(true);
  };

  const handleDownloadQR = async (trip: Trip, link: string) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 1200;
    canvas.height = 1600;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = COLORS.PRIMARY;
    ctx.lineWidth = 40;
    ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

    const logo = new Image();
    logo.crossOrigin = "anonymous";
    logo.src = LOGO_URL;

    const qr = new Image();
    qr.crossOrigin = "anonymous";
    qr.src = `https://api.qrserver.com/v1/create-qr-code/?size=800x800&data=${encodeURIComponent(link)}`;

    await Promise.all([
      new Promise(res => logo.onload = res),
      new Promise(res => qr.onload = res)
    ]);

    const logoW = 280;
    const logoH = (logo.height / logo.width) * logoW;
    ctx.drawImage(logo, (canvas.width - logoW) / 2, 100, logoW, logoH);

    ctx.fillStyle = COLORS.PRIMARY;
    ctx.textAlign = 'center';
    ctx.font = 'black 60px Inter, sans-serif';
    ctx.fillText(trip.title.toUpperCase(), canvas.width / 2, 380);

    ctx.drawImage(qr, (canvas.width - 700) / 2, 480, 700, 700);

    ctx.fillStyle = '#F3F4F6';
    ctx.roundRect(100, 1220, 1000, 300, 40);
    ctx.fill();

    ctx.fillStyle = '#374151';
    ctx.font = 'bold 45px Inter, sans-serif';
    ctx.fillText(trip.school, canvas.width / 2, 1300);
    
    ctx.font = '500 35px Inter, sans-serif';
    ctx.fillText(`Destino: ${trip.destination}`, canvas.width / 2, 1360);
    ctx.fillText(`Data: ${trip.date} • Turmas: ${trip.allowedClasses.join(', ')}`, canvas.width / 2, 1420);

    ctx.fillStyle = COLORS.PRIMARY;
    ctx.font = 'black 30px Inter, sans-serif';
    ctx.fillText("ESCANEIE PARA ASSINAR O CONTRATO", canvas.width / 2, 1480);

    const dataUrl = canvas.toDataURL('image/png');
    const downloadLink = document.createElement('a');
    downloadLink.href = dataUrl;
    downloadLink.download = `Arte_QR_Patitour_${trip.shortId}.png`;
    downloadLink.click();
  };

  if (showForm) {
    return (
      <div className="bg-white min-h-screen">
        <TripForm 
          onClose={() => { setShowForm(false); setEditingTrip(undefined); loadData(); }}
          onSave={(trip) => { storageService.saveTrip(trip); setShowForm(false); setEditingTrip(undefined); loadData(); }}
          initialData={editingTrip}
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 animate-slide-up">
      {/* Área de Filtros e Busca */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12 bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100">
        <div className="space-y-4 w-full md:w-auto">
          <div>
            <h2 className="text-3xl font-black text-gray-800 tracking-tight uppercase leading-none">Minhas Viagens</h2>
            <p className="text-gray-400 font-medium mt-2">Gestão centralizada de roteiros e adesões</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Ano:</span>
            <select 
              value={yearFilter} 
              onChange={(e) => setYearFilter(e.target.value)} 
              className="px-6 py-2 rounded-xl border border-gray-100 bg-gray-50 font-black text-patitour-primary outline-none focus:ring-4 ring-patitour-primary/5 transition-all cursor-pointer"
            >
              <option value="2025">2025</option>
              <option value="2026">2026</option>
              <option value="2027">2027</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
          {/* Campo de Pesquisa de Aluno */}
          <div className="relative w-full sm:w-80">
            <input 
              type="text" 
              placeholder="Pesquisar Aluno por nome ou CPF..." 
              value={studentSearch}
              onChange={(e) => {
                setStudentSearch(e.target.value);
                setIsSearchingStudents(e.target.value.length > 0);
              }}
              className="w-full pl-12 pr-6 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:ring-4 ring-patitour-primary/5 transition-all outline-none font-medium placeholder:text-gray-300"
            />
            <svg className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          <button 
            onClick={handleCreate} 
            className="w-full sm:w-auto bg-patitour-primary hover:bg-patitour-secondary text-white px-10 py-4 rounded-2xl font-black transition-all shadow-xl shadow-patitour-primary/20 flex items-center justify-center gap-2 uppercase text-xs tracking-widest active:scale-95"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" /></svg>
            Nova Viagem
          </button>
        </div>
      </div>

      {/* Resultados da Busca de Alunos */}
      {isSearchingStudents && (
        <div className="mb-12 animate-slide-up">
          <div className="flex justify-between items-center mb-6 px-4">
            <h3 className="text-xl font-black text-gray-800 uppercase tracking-tight">Alunos Encontrados ({foundStudents.length})</h3>
            <button onClick={() => { setStudentSearch(''); setIsSearchingStudents(false); }} className="text-xs font-black text-red-500 uppercase tracking-widest">Limpar Busca</button>
          </div>
          
          {foundStudents.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border-2 border-dashed border-gray-200">
              <p className="text-gray-400 font-medium">Nenhum aluno encontrado com o termo "{studentSearch}".</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {foundStudents.map(student => {
                const trip = trips.find(t => t.id === student.tripId);
                return (
                  <div key={student.id} className="bg-white p-6 rounded-3xl shadow-sm border border-patitour-primary/10 hover:shadow-xl transition-all group">
                    <div className="flex justify-between items-start mb-4">
                      <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${student.status === 'pago' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>{student.status}</span>
                      <button onClick={() => { 
                        if (trip) { 
                          onViewTrip(trip); 
                        } 
                      }} className="text-patitour-primary text-[10px] font-black uppercase tracking-widest border border-patitour-primary/20 px-3 py-1 rounded-lg hover:bg-patitour-primary hover:text-white transition-all">Ver na Viagem</button>
                    </div>
                    <p className="font-black text-gray-800 text-lg leading-tight mb-1">{student.name}</p>
                    <p className="text-xs text-gray-400 font-bold mb-4">Escola: {trip?.school || 'Viagem Removida'}</p>
                    <div className="pt-4 border-t border-gray-50 space-y-2">
                      <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest leading-none">Responsável</p>
                      <p className="text-sm font-bold text-gray-700">{student.guardianLegal.name}</p>
                      <p className="text-xs text-gray-400">{student.guardianLegal.phone}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <hr className="my-16 border-gray-100" />
        </div>
      )}

      {/* Listagem de Viagens */}
      <div className="px-4 mb-6">
         <h3 className="text-xl font-black text-gray-800 uppercase tracking-tight">Listagem de Roteiros (Ordem Cronológica)</h3>
      </div>
      
      {filteredTrips.length === 0 ? (
        <div className="bg-white rounded-[3rem] p-24 text-center border-2 border-dashed border-gray-100">
          <p className="text-gray-300 text-xl font-black uppercase tracking-widest italic">Nenhuma viagem ativa para {yearFilter}</p>
          <button onClick={handleCreate} className="mt-6 text-patitour-primary font-bold hover:underline">Clique para criar a primeira</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredTrips.map(trip => {
            const tripStudents = students.filter(s => s.tripId === trip.id);
            const tripPaid = tripStudents.filter(s => s.status === 'pago').length;
            const publicLink = `${window.location.origin}/#/c/${trip.shortId}`;

            return (
              <div key={trip.id} className="bg-white rounded-[2.5rem] shadow-sm hover:shadow-2xl transition-all overflow-hidden group border border-gray-50 flex flex-col relative">
                <div className="p-8">
                  <div className="flex justify-between items-start mb-6">
                    <div className="bg-patitour-bgSuccess text-patitour-primary text-[10px] font-black px-4 py-2 rounded-xl uppercase tracking-widest border border-patitour-primary/5 shadow-sm" title="Código Único do Link de Adesão">CÓDIGO: {trip.shortId}</div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => onSimulate(trip)} 
                        className="text-patitour-primary hover:bg-patitour-bgSuccess p-2 rounded-xl transition-all bg-gray-50" 
                        title="Simular Adesão (Teste Interno)"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                      </button>
                      <button onClick={() => handleEdit(trip)} className="text-gray-400 hover:text-patitour-primary p-2 transition-all bg-gray-50 rounded-xl"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg></button>
                      {role === 'admin' && (<button onClick={() => handleDelete(trip.id)} className="text-gray-400 hover:text-red-500 p-2 transition-all bg-gray-50 rounded-xl"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>)}
                    </div>
                  </div>
                  
                  <h3 className="text-2xl font-black text-gray-800 leading-none mb-2 group-hover:text-patitour-primary transition-colors">{trip.title}</h3>
                  <p className="text-sm text-patitour-primary font-black uppercase tracking-wider mb-6 opacity-70">{trip.school}</p>
                  
                  <div className="space-y-3 mb-8 text-sm text-gray-500">
                    <div className="flex items-center gap-3 font-medium"><svg className="w-5 h-5 text-patitour-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /></svg>{trip.destination}</div>
                    <div className="flex items-center gap-3 font-medium"><svg className="w-5 h-5 text-patitour-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>{trip.date}</div>
                  </div>

                  {/* Indicadores Visuais de Alunos por Viagem */}
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="bg-gray-50 p-5 rounded-3xl border border-gray-100 flex flex-col items-center">
                      <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Total Alunos</p>
                      <p className="text-3xl font-black text-gray-800">{tripStudents.length}</p>
                    </div>
                    <div className="bg-patitour-bgSuccess p-5 rounded-3xl border border-patitour-primary/10 flex flex-col items-center">
                      <p className="text-[10px] text-patitour-primary font-black uppercase tracking-widest mb-1">Confirmados</p>
                      <p className="text-3xl font-black text-patitour-primary">{tripPaid}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-auto p-6 bg-gray-50/50 border-t border-gray-100 flex flex-col gap-4">
                  <div className="flex items-center gap-6">
                    <div className="bg-white p-3 rounded-2xl shadow-inner border border-gray-100"><QRGenerator value={publicLink} size={100} /></div>
                    <div className="flex-1 space-y-3">
                      <button onClick={() => onViewTrip(trip)} className="w-full bg-white border border-gray-200 hover:border-patitour-primary hover:text-patitour-primary py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-sm">Gerenciar Alunos</button>
                      <button onClick={() => handleDownloadQR(trip, publicLink)} className="w-full bg-white border border-gray-200 hover:border-patitour-accent hover:text-patitour-accent py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-sm">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                        Arte p/ Impressão
                      </button>
                    </div>
                  </div>
                  <button onClick={() => { navigator.clipboard.writeText(publicLink); alert('Link de adesão copiado para o WhatsApp!'); }} className="w-full bg-patitour-primary text-white py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-patitour-primary/10 active:scale-95 transition-all">Copiar Link de Adesão</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
