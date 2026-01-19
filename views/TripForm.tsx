
import React, { useState, useEffect } from 'react';
import { Trip, Installment } from '../types';
import { generateId, generateShortId, formatDate } from '../utils';
import { DEFAULT_CLAUSES, COLORS } from '../constants';

interface TripFormProps {
  onClose: () => void;
  onSave: (trip: Trip) => void;
  initialData?: Trip;
}

const TripForm: React.FC<TripFormProps> = ({ onClose, onSave, initialData }) => {
  const [formData, setFormData] = useState<Partial<Trip>>(initialData || {
    id: generateId(),
    shortId: generateShortId(),
    clauses: { ...DEFAULT_CLAUSES },
    allowedClasses: [],
    installments: [],
    foodInfo: '',
    activitiesInfo: ''
  });

  const [classInput, setClassInput] = useState('');
  const [instDate, setInstDate] = useState('');
  const [instValue, setInstValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.title && formData.school) {
      onSave(formData as Trip);
    }
  };

  const addClass = () => {
    if (classInput) {
      setFormData(prev => ({
        ...prev,
        allowedClasses: [...(prev.allowedClasses || []), classInput.trim()]
      }));
      setClassInput('');
    }
  };

  const addInstallment = () => {
    if (instDate && instValue) {
      const newInst: Installment = { date: instDate, amount: Number(instValue) };
      setFormData(prev => ({
        ...prev,
        installments: [...(prev.installments || []), newInst]
      }));
      setInstDate('');
      setInstValue('');
    }
  };

  return (
    <div className="w-full bg-white flex flex-col animate-slide-up">
      <div className="bg-white border-b border-gray-100 p-6 flex justify-between items-center sticky top-0 z-30 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-2 h-10 bg-patitour-primary rounded-full shadow-lg shadow-patitour-primary/20"></div>
          <div>
            <h2 className="text-2xl font-black text-gray-800 tracking-tight leading-none uppercase">Configurar Viagem</h2>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Painel Administrativo de Roteiros</p>
          </div>
        </div>
        <button 
          onClick={onClose} 
          className="group px-6 py-3 bg-gray-50 hover:bg-red-50 rounded-full transition-all text-gray-400 hover:text-red-500 flex items-center gap-2 border border-gray-100"
        >
          <span className="text-xs font-black uppercase">CANCELAR E SAIR</span>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="w-full bg-white">
        <form onSubmit={handleSubmit} className="max-w-6xl mx-auto px-6 py-12 md:py-16 space-y-20">
          
          <section className="space-y-10">
            <div className="flex items-center gap-4">
              <span className="bg-patitour-primary/10 text-patitour-primary w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl">01</span>
              <div>
                <h3 className="text-xl font-black text-gray-800 uppercase tracking-tight">Informações Básicas</h3>
                <div className="h-1 w-16 bg-patitour-primary rounded-full mt-1"></div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-3">
                <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Título da Viagem</label>
                <input required className="w-full px-8 py-5 rounded-2xl border border-gray-200 bg-gray-50/30 outline-none focus:bg-white focus:ring-4 ring-patitour-primary/5 transition-all text-xl font-medium" value={formData.title || ''} onChange={e => setFormData({ ...formData, title: e.target.value })} placeholder="Ex: Formatura Porto Seguro 2026" />
              </div>
              <div className="space-y-3">
                <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Escola / Instituição</label>
                <input required className="w-full px-8 py-5 rounded-2xl border border-gray-200 bg-gray-50/30 outline-none focus:bg-white focus:ring-4 ring-patitour-primary/5 transition-all text-xl font-medium" value={formData.school || ''} onChange={e => setFormData({ ...formData, school: e.target.value })} placeholder="Ex: Colégio Objetivo" />
              </div>
              <div className="space-y-3">
                <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Destino / Cidade</label>
                <input required className="w-full px-8 py-5 rounded-2xl border border-gray-200 bg-gray-50/30 outline-none focus:bg-white focus:ring-4 ring-patitour-primary/5 transition-all text-xl font-medium" value={formData.destination || ''} onChange={e => setFormData({ ...formData, destination: e.target.value })} placeholder="Ex: Porto Seguro - BA" />
              </div>
              <div className="grid grid-cols-3 gap-6">
                <div className="space-y-3">
                  <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest text-center block">Data</label>
                  <input required className="w-full px-4 py-5 rounded-2xl border border-gray-200 bg-gray-50/30 outline-none focus:bg-white focus:ring-4 ring-patitour-primary/5 transition-all text-center font-bold text-lg" value={formData.date || ''} onChange={e => setFormData({ ...formData, date: formatDate(e.target.value) })} placeholder="DD/MM/AAAA" />
                </div>
                <div className="space-y-3">
                  <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest text-center block">Saída</label>
                  <input type="time" required className="w-full px-4 py-5 rounded-2xl border border-gray-200 bg-gray-50/30 outline-none focus:bg-white focus:ring-4 ring-patitour-primary/5 transition-all text-center font-bold text-lg" value={formData.startTime || ''} onChange={e => setFormData({ ...formData, startTime: e.target.value })} />
                </div>
                <div className="space-y-3">
                  <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest text-center block">Retorno</label>
                  <input type="time" required className="w-full px-4 py-5 rounded-2xl border border-gray-200 bg-gray-50/30 outline-none focus:bg-white focus:ring-4 ring-patitour-primary/5 transition-all text-center font-bold text-lg" value={formData.endTime || ''} onChange={e => setFormData({ ...formData, endTime: e.target.value })} />
                </div>
              </div>
            </div>
          </section>

          <hr className="border-gray-100" />

          <section className="space-y-10">
            <div className="flex items-center gap-4">
              <span className="bg-patitour-primary/10 text-patitour-primary w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl">02</span>
              <div>
                <h3 className="text-xl font-black text-gray-800 uppercase tracking-tight">Financeiro & Turmas</h3>
                <div className="h-1 w-16 bg-patitour-primary rounded-full mt-1"></div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-3">
                <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Preço Total da Viagem (R$)</label>
                <div className="relative">
                  <span className="absolute left-8 top-1/2 -translate-y-1/2 text-patitour-primary font-black text-2xl">R$</span>
                  <input type="number" step="0.01" required className="w-full pl-20 pr-8 py-6 rounded-2xl border border-gray-200 bg-gray-50/30 outline-none focus:bg-white focus:ring-4 ring-patitour-primary/5 transition-all text-4xl font-black" value={formData.price || ''} onChange={e => setFormData({ ...formData, price: Number(e.target.value) })} placeholder="0,00" />
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Link de Pagamento Asaas</label>
                <input required className="w-full px-8 py-6 rounded-2xl border border-gray-200 bg-gray-50/30 outline-none focus:bg-white focus:ring-4 ring-patitour-primary/5 transition-all text-sm text-blue-500 font-bold" value={formData.asaasLink || ''} onChange={e => setFormData({ ...formData, asaasLink: e.target.value })} placeholder="https://asaas.com/c/..." />
              </div>

              <div className="md:col-span-2 bg-gray-50/50 p-8 rounded-3xl border border-gray-100 space-y-6">
                <label className="text-[11px] font-black text-gray-500 uppercase tracking-widest block ml-1">Multi-Vencimentos (Adicionar Parcelas)</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input className="px-6 py-4 rounded-xl border border-gray-200 bg-white" type="text" placeholder="Vencimento (DD/MM/AAAA)" value={instDate} onChange={e => setInstDate(formatDate(e.target.value))} />
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">R$</span>
                    <input className="w-full pl-10 pr-4 py-4 rounded-xl border border-gray-200 bg-white" type="number" step="0.01" placeholder="Valor" value={instValue} onChange={e => setInstValue(e.target.value)} />
                  </div>
                  <button type="button" onClick={addInstallment} className="bg-patitour-primary text-white font-black rounded-xl hover:bg-patitour-secondary transition-all shadow-lg">+ ADICIONAR PARCELA</button>
                </div>
                <div className="flex flex-wrap gap-3">
                  {formData.installments?.map((inst, idx) => (
                    <div key={idx} className="bg-white px-5 py-3 rounded-2xl border border-gray-200 flex items-center gap-4 shadow-sm animate-slide-up">
                      <div className="flex flex-col">
                        <span className="text-[9px] text-gray-400 font-bold uppercase">{idx + 1}ª Parcela</span>
                        <span className="text-sm font-black text-gray-800">{inst.date}</span>
                      </div>
                      <span className="text-base font-black text-patitour-primary">
                        R$ {inst.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                      <button type="button" onClick={() => setFormData(prev => ({ ...prev, installments: prev.installments?.filter((_, i) => i !== idx) }))} className="text-red-300 hover:text-red-500 text-xl font-bold">×</button>
                    </div>
                  ))}
                  {formData.installments?.length === 0 && <p className="text-xs text-gray-300 italic">Nenhuma parcela adicionada ainda.</p>}
                </div>
              </div>

              <div className="md:col-span-2 space-y-6">
                <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Turmas Autorizadas</label>
                <div className="flex gap-4">
                  <input className="flex-1 px-8 py-5 rounded-2xl border border-gray-200 bg-gray-50/30 outline-none focus:bg-white focus:ring-4 ring-patitour-primary/5 transition-all text-xl font-medium" value={classInput} onChange={e => setClassInput(e.target.value)} onKeyPress={e => e.key === 'Enter' && (e.preventDefault(), addClass())} placeholder="Ex: 5º Ano A, 9º B..." />
                  <button type="button" onClick={addClass} className="bg-patitour-primary text-white px-12 rounded-2xl font-black shadow-2xl shadow-patitour-primary/20 hover:bg-patitour-secondary transition-all uppercase text-xs tracking-widest">ADICIONAR</button>
                </div>
                <div className="flex flex-wrap gap-4 pt-2">
                  {formData.allowedClasses?.map(c => (
                    <span key={c} className="bg-patitour-bgSuccess text-patitour-primary px-6 py-4 rounded-2xl text-base font-black flex items-center gap-4 border border-patitour-primary/10 shadow-sm animate-slide-up">{c} <button type="button" onClick={() => setFormData(prev => ({ ...prev, allowedClasses: prev.allowedClasses?.filter(item => item !== c) }))} className="hover:text-red-500"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg></button></span>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <hr className="border-gray-100" />

          <section className="space-y-12">
            <div className="flex items-center gap-4">
              <span className="bg-patitour-primary/10 text-patitour-primary w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl">03</span>
              <div>
                <h3 className="text-xl font-black text-gray-800 uppercase tracking-tight">Roteiro, Alimentação & Atividades</h3>
                <div className="h-1 w-16 bg-patitour-primary rounded-full mt-1"></div>
              </div>
            </div>
            
            <div className="space-y-10">
              <div className="space-y-5">
                <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                  <label className="text-xs font-black text-gray-500 uppercase tracking-widest flex items-center gap-3"><span className="text-2xl">📝</span> ITENS INCLUSOS DA VIAGEM</label>
                </div>
                <textarea rows={8} className="w-full px-10 py-8 rounded-[2.5rem] border border-gray-200 bg-gray-50/20 outline-none focus:bg-white focus:ring-4 ring-patitour-primary/5 transition-all text-base leading-relaxed text-gray-600 shadow-inner" value={formData.clauses?.inclusions || ''} onChange={e => setFormData({ ...formData, clauses: { ...formData.clauses, inclusions: e.target.value } as any })} />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-5">
                  <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                    <label className="text-xs font-black text-gray-500 uppercase tracking-widest flex items-center gap-3"><span className="text-2xl">🍽️</span> ALIMENTAÇÃO</label>
                  </div>
                  <textarea rows={5} className="w-full px-8 py-6 rounded-[2rem] border border-gray-200 bg-gray-50/20 outline-none focus:bg-white focus:ring-4 ring-patitour-primary/5 transition-all text-sm leading-relaxed text-gray-600" value={formData.foodInfo || ''} onChange={e => setFormData({ ...formData, foodInfo: e.target.value })} placeholder="Descreva aqui os detalhes da alimentação inclusa (ou deixe vazio se não houver)..." />
                </div>
                <div className="space-y-5">
                  <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                    <label className="text-xs font-black text-gray-500 uppercase tracking-widest flex items-center gap-3"><span className="text-2xl">🎡</span> ATIVIDADES INCLUSAS</label>
                  </div>
                  <textarea rows={5} className="w-full px-8 py-6 rounded-[2rem] border border-gray-200 bg-gray-50/20 outline-none focus:bg-white focus:ring-4 ring-patitour-primary/5 transition-all text-sm leading-relaxed text-gray-600" value={formData.activitiesInfo || ''} onChange={e => setFormData({ ...formData, activitiesInfo: e.target.value })} placeholder="Descreva aqui as atividades e atrações inclusas no roteiro..." />
                </div>
              </div>
            </div>
          </section>

          <hr className="border-gray-100" />

          <section className="space-y-12">
            <div className="flex items-center gap-4">
              <span className="bg-patitour-primary/10 text-patitour-primary w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl">04</span>
              <div>
                <h3 className="text-xl font-black text-gray-800 uppercase tracking-tight">Cláusulas Contratuais</h3>
                <div className="h-1 w-16 bg-patitour-primary rounded-full mt-1"></div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 gap-16">
              {[
                { key: 'payment', label: 'Cláusula II: Pagamento & Vagas', icon: '💰' },
                { key: 'cancellation', label: 'Cláusula III: Cancelamento', icon: '❌' },
                { key: 'pcd', label: 'Cláusula IV: Política PCD', icon: '♿' },
                { key: 'rules', label: 'Cláusula V: Regras Gerais', icon: '⚠️' },
                { key: 'documentation', label: 'Cláusula VI: Documentação', icon: '📄' },
              ].map(field => (
                <div key={field.key} className="space-y-5">
                  <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                    <label className="text-xs font-black text-gray-500 uppercase tracking-widest flex items-center gap-3"><span className="text-2xl">{field.icon}</span>{field.label}</label>
                    <span className="text-[10px] text-gray-300 font-bold uppercase tracking-widest bg-gray-50 px-3 py-1 rounded-lg">Edição Livre</span>
                  </div>
                  <textarea rows={8} className="w-full px-10 py-8 rounded-[2.5rem] border border-gray-200 bg-gray-50/20 outline-none focus:bg-white focus:ring-4 ring-patitour-primary/5 transition-all text-base leading-relaxed text-gray-600 shadow-inner" value={(formData.clauses as any)?.[field.key] || ''} onChange={e => setFormData({ ...formData, clauses: { ...formData.clauses, [field.key]: e.target.value } as any })} />
                </div>
              ))}
            </div>
          </section>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-10 pb-32">
            <button type="button" onClick={onClose} className="w-full sm:w-auto px-16 py-6 rounded-2xl font-black text-gray-400 hover:text-red-500 transition-all text-xs uppercase tracking-widest border border-transparent hover:border-red-100 hover:bg-red-50">Descartar e Voltar</button>
            <button type="submit" className="w-full sm:w-auto px-32 py-6 bg-patitour-primary text-white rounded-2xl font-black shadow-2xl shadow-patitour-primary/30 hover:scale-[1.03] hover:bg-patitour-secondary transition-all active:scale-95 text-xs uppercase tracking-widest">SALVAR CONFIGURAÇÕES DA VIAGEM</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TripForm;
