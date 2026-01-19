
import React, { useState, useEffect } from 'react';
import { Trip, Student } from '../types';
import { storageService } from '../services/storageService';
import { formatCPF, downloadCSV } from '../utils';
import { COLORS } from '../constants';

interface StudentManagementProps {
  trip: Trip;
  onBack: () => void;
  role: 'admin' | 'assistant';
}

const StudentManagement: React.FC<StudentManagementProps> = ({ trip, onBack, role }) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [filter, setFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('todos');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = () => {
    const all = storageService.getStudents();
    setStudents(all.filter(s => s.tripId === trip.id));
  };

  const togglePaid = (student: Student) => {
    const updated = { ...student, status: student.status === 'pago' ? 'pendente' : 'pago' as any };
    storageService.saveStudent(updated);
    loadStudents();
  };

  const filtered = students.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(filter.toLowerCase()) || s.guardianLegal.name.toLowerCase().includes(filter.toLowerCase());
    const matchesStatus = statusFilter === 'todos' || 
                         (statusFilter === 'pago' && s.status === 'pago') ||
                         (statusFilter === 'pendente' && s.status === 'pendente') ||
                         (statusFilter === 'medical' && (s.medical.hasAllergy || s.medical.hasDisease || s.medical.isPCD));
    return matchesSearch && matchesStatus;
  });

  const exportPassengers = () => {
    const paid = students.filter(s => s.status === 'pago');
    if (!paid.length) return alert('Nenhum aluno pago para exportar.');
    const header = `${trip.school};${trip.destination};${trip.date}`;
    const data = paid.map(s => ({
      Nome: s.name,
      CPF: s.cpf,
      Nascimento: s.dob,
      Turma: s.studentClass,
      Responsável: s.guardianLegal.name,
      Contato: s.guardianLegal.phone
    }));
    downloadCSV(data, `Passageiros_${trip.id}.csv`, header);
  };

  const exportMedical = () => {
    const medical = students.filter(s => s.medical.hasAllergy || s.medical.hasDisease || s.medical.isPCD);
    if (!medical.length) return alert('Nenhum aluno com atenção médica para exportar.');
    const header = `${trip.school};${trip.destination};${trip.date}`;
    const data = medical.map(s => ({
      Nome: s.name,
      Turma: s.studentClass,
      Alergia: s.medical.hasAllergy ? s.medical.allergyDetails : 'Não',
      Doença: s.medical.hasDisease ? s.medical.diseaseDetails : 'Não',
      PCD: s.medical.isPCD ? s.medical.pcdDetails : 'Não',
      Comportamental: s.medical.behavioralInfo,
      Responsável: s.guardianLegal.name,
      Emergência: s.guardianLegal.phone
    }));
    downloadCSV(data, `Ficha_Medica_${trip.id}.csv`, header);
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 animate-slide-up">
      <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <button onClick={onBack} className="text-patitour-primary font-bold flex items-center gap-2 mb-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            Voltar ao Dashboard
          </button>
          <h2 className="text-2xl font-black text-gray-800">{trip.title}</h2>
          <p className="text-gray-500">{trip.school} • {trip.date}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportPassengers} className="bg-white border border-gray-200 px-4 py-2 rounded-xl text-xs font-bold shadow-sm hover:border-patitour-primary transition-all">Exportar Passageiros</button>
          <button onClick={exportMedical} className="bg-white border border-gray-200 px-4 py-2 rounded-xl text-xs font-bold shadow-sm hover:border-red-400 transition-all">Lista Médica</button>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 bg-gray-50 flex flex-col md:flex-row gap-4">
          <input
            placeholder="Buscar por nome do aluno ou pai..."
            className="flex-1 px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 ring-patitour-primary"
            value={filter}
            onChange={e => setFilter(e.target.value)}
          />
          <select
            className="px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 ring-patitour-primary font-medium"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="todos">Todos os Alunos</option>
            <option value="pago">Apenas Pagos</option>
            <option value="pendente">Apenas Pendentes</option>
            <option value="medical">Atenção Médica</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Aluno</th>
                <th className="px-6 py-4">Turma</th>
                <th className="px-6 py-4">Responsável</th>
                <th className="px-6 py-4 text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map(s => (
                <tr key={s.id} className="hover:bg-gray-50 transition-colors group">
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => togglePaid(s)}
                      className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter transition-all ${
                        s.status === 'pago' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {s.status}
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-bold text-gray-800">{s.name}</p>
                    <p className="text-[10px] text-gray-400 font-mono">{s.cpf}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className="bg-gray-100 px-2 py-1 rounded text-xs font-bold">{s.studentClass}</span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-medium">{s.guardianLegal.name}</p>
                    <p className="text-xs text-gray-500">{s.guardianLegal.phone}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center gap-2">
                      <button 
                        onClick={() => togglePaid(s)}
                        title="Alternar Pagamento"
                        className="p-2 bg-gray-100 hover:bg-patitour-bgSuccess hover:text-patitour-primary rounded-lg transition-all"
                      >
                        <span className="font-bold">$</span>
                      </button>
                      <button 
                        onClick={() => setSelectedStudent(s)}
                        title="Ver Detalhes"
                        className="p-2 bg-gray-100 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition-all"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                      </button>
                      {role === 'admin' && (
                        <button 
                          className="p-2 bg-gray-100 hover:bg-amber-50 hover:text-amber-600 rounded-lg transition-all"
                          onClick={() => alert('Modo edição habilitado via Admin')}
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedStudent && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto animate-slide-up">
            <div className="sticky top-0 bg-white border-b border-gray-100 p-6 flex justify-between items-center z-10">
              <h2 className="text-xl font-black text-gray-800">Ficha do Aluno</h2>
              <button onClick={() => setSelectedStudent(null)} className="p-2 hover:bg-gray-100 rounded-full">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <div className="p-8 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <section className="space-y-4">
                  <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest border-b pb-2">Dados do Aluno</h3>
                  <div className="space-y-2">
                    <p className="text-sm text-gray-500">Nome Completo</p>
                    <p className="font-bold text-gray-800">{selectedStudent.name}</p>
                    
                    <p className="text-sm text-gray-500 mt-4">CPF</p>
                    <div className="flex items-center gap-2">
                      <p className="font-mono text-gray-800">{selectedStudent.cpf}</p>
                      <button onClick={() => { navigator.clipboard.writeText(selectedStudent.cpf); alert('Copiado!'); }} className="text-blue-500 text-xs">Copiar</button>
                      <a href={`https://servicos.receita.fazenda.gov.br/Servicos/CPF/ConsultaSituacao/ConsultaPublica.asp`} target="_blank" className="text-patitour-primary text-xs">Consultar</a>
                    </div>

                    <p className="text-sm text-gray-500 mt-4">Nascimento / Turma</p>
                    <p className="font-bold text-gray-800">{selectedStudent.dob} • {selectedStudent.studentClass}</p>
                  </div>
                </section>

                <section className="space-y-4">
                  <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest border-b pb-2">Ficha Médica</h3>
                  <div className="space-y-3">
                    <div className={`p-3 rounded-xl border ${selectedStudent.medical.hasAllergy ? 'border-red-100 bg-red-50' : 'border-gray-100 bg-gray-50'}`}>
                      <p className="text-xs font-bold text-gray-600">Alergias</p>
                      <p className="text-sm">{selectedStudent.medical.hasAllergy ? selectedStudent.medical.allergyDetails : 'Nenhuma'}</p>
                    </div>
                    <div className={`p-3 rounded-xl border ${selectedStudent.medical.hasDisease ? 'border-amber-100 bg-amber-50' : 'border-gray-100 bg-gray-50'}`}>
                      <p className="text-xs font-bold text-gray-600">Doenças</p>
                      <p className="text-sm">{selectedStudent.medical.hasDisease ? selectedStudent.medical.diseaseDetails : 'Nenhuma'}</p>
                    </div>
                    <div className={`p-3 rounded-xl border border-gray-100 bg-gray-50`}>
                      <p className="text-xs font-bold text-gray-600">Comportamental</p>
                      <p className="text-sm">{selectedStudent.medical.behavioralInfo || 'Sem observações'}</p>
                    </div>
                  </div>
                </section>

                <section className="space-y-4">
                  <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest border-b pb-2">Responsável</h3>
                  <div className="space-y-2">
                    <p className="text-sm text-gray-500">Legal: {selectedStudent.guardianLegal.name}</p>
                    <div className="flex items-center gap-3">
                      <p className="font-bold">{selectedStudent.guardianLegal.phone}</p>
                      <a 
                        href={`https://wa.me/55${selectedStudent.guardianLegal.phone.replace(/\D/g, '')}`} 
                        target="_blank"
                        className="bg-green-500 text-white p-1 rounded-lg"
                      >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
                      </a>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">Financeiro: {selectedStudent.guardianFinancial.name}</p>
                    <p className="text-[10px] font-mono">{selectedStudent.guardianFinancial.cpf}</p>
                  </div>
                </section>

                <section className="space-y-4">
                  <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest border-b pb-2">Assinatura Digital</h3>
                  <div className="border border-gray-100 rounded-2xl p-2 bg-gray-50 flex items-center justify-center">
                    <img src={selectedStudent.signature} alt="Assinatura" className="max-h-32" />
                  </div>
                </section>
              </div>

              <div className="pt-6 border-t border-gray-100 flex justify-end gap-3">
                 <button
                  onClick={() => {
                    const printWindow = window.open('', '_blank');
                    if (printWindow) {
                      printWindow.document.write(`<html><body><img src="${selectedStudent.signature}" /></body></html>`);
                      printWindow.document.close();
                      printWindow.print();
                    }
                  }}
                  className="px-6 py-3 bg-gray-100 rounded-xl font-bold text-gray-600 hover:bg-gray-200 transition-all"
                >
                  Ver Assinatura Ampliada
                </button>
                <button
                  onClick={() => setSelectedStudent(null)}
                  className="px-6 py-3 bg-patitour-primary text-white rounded-xl font-bold hover:bg-patitour-secondary transition-all"
                >
                  Fechar Visualização
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentManagement;
