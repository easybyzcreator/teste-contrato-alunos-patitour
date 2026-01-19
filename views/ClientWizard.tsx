
import React, { useState } from 'react';
import { Trip, Student } from '../types';
import { LOGO_URL, COLORS } from '../constants';
import { generateId, formatCPF, formatPhone, formatDate, validateCPF } from '../utils';
import SignatureCanvas from '../components/SignatureCanvas';
import { storageService } from '../services/storageService';

interface ClientWizardProps {
  trip: Trip;
  onSuccess: (studentName: string) => void;
  forceContractOnly?: boolean;
}

const ClientWizard: React.FC<ClientWizardProps> = ({ trip, onSuccess, forceContractOnly = false }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<Partial<Student>>({
    id: generateId(),
    tripId: trip.id,
    status: 'pendente',
    studentClass: '',
    medical: {
      hasDisease: false,
      diseaseDetails: '',
      hasAllergy: false,
      allergyDetails: '',
      hasDietRestriction: false,
      dietDetails: '',
      isPCD: false,
      pcdDetails: '',
      behavioralInfo: ''
    },
    guardianLegal: { name: '', cpf: '', rg: '', phone: '', address: '' },
    guardianFinancial: { name: '', cpf: '', phone: '', address: '' }
  });
  
  const [signature, setSignature] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState({
    cancel: false,
    payment: false,
    docs: false,
    pcd: false,
    rules: false
  });

  const [errors, setErrors] = useState<Record<string, boolean>>({});

  const validateCurrentStep = () => {
    const newErrors: Record<string, boolean> = {};
    
    if (step === 2) {
      if (!formData.cpf || !validateCPF(formData.cpf)) newErrors.studentCpf = true;
      if (!formData.name) newErrors.studentName = true;
      if (!formData.studentClass) newErrors.studentClass = true;
    }

    if (step === 3) {
      if (formData.medical?.hasDisease && !formData.medical.diseaseDetails) newErrors.diseaseDetails = true;
      if (formData.medical?.hasAllergy && !formData.medical.allergyDetails) newErrors.allergyDetails = true;
      if (formData.medical?.hasDietRestriction && !formData.medical.dietDetails) newErrors.dietDetails = true;
    }

    if (step === 4) {
      if (!formData.guardianLegal?.cpf || !validateCPF(formData.guardianLegal.cpf)) newErrors.legalCpf = true;
      if (!formData.guardianFinancial?.cpf || !validateCPF(formData.guardianFinancial.cpf)) newErrors.financialCpf = true;
      if (!formData.guardianLegal?.name) newErrors.legalName = true;
      if (!formData.guardianFinancial?.name) newErrors.financialName = true;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateCurrentStep()) {
      setStep(s => s + 1);
    } else {
      alert('Por favor, corrija os campos sinalizados em vermelho.');
    }
  };
  
  const prevStep = () => {
    setErrors({});
    setStep(s => s - 1);
  };

  const handleFinish = () => {
    if (!signature) return alert('Por favor, assine o contrato para finalizar.');
    if (!Object.values(acceptedTerms).every(Boolean)) return alert('Você deve aceitar todos os termos jurídicos lendo os textos.');
    
    const student = {
      ...formData,
      signature,
      createdAt: new Date().toISOString()
    } as Student;

    storageService.saveStudent(student);
    onSuccess(student.name);
  };

  const renderHeader = () => (
    <div className="bg-white border-b border-gray-100 p-6 flex items-center justify-between sticky top-0 z-[60] shadow-sm no-print">
      <img src={LOGO_URL} alt="Patitour" className="h-8 md:h-12" />
      <div className="flex gap-1 md:gap-2">
        {[1, 2, 3, 4, 5, 6].map(s => (
          <div key={s} className={`h-1.5 w-6 md:w-10 rounded-full transition-all ${step >= s ? 'bg-patitour-primary' : 'bg-gray-100'}`} />
        ))}
      </div>
    </div>
  );

  return (
    <>
      {!forceContractOnly && (
        <div className="min-h-screen bg-gray-50 pb-20 no-print">
          {renderHeader()}

          <div className="max-w-3xl mx-auto p-4 mt-6">
            {step === 1 && (
              <div className="animate-slide-up space-y-8">
                <div className="bg-patitour-primary text-white p-10 rounded-[2.5rem] shadow-2xl overflow-hidden relative">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16"></div>
                  <h1 className="text-4xl font-black mb-2 tracking-tight leading-none">{trip.title}</h1>
                  <p className="text-patitour-soft font-bold text-lg">{trip.school}</p>
                  <div className="mt-4 flex items-center gap-2 text-white/60 font-medium italic">
                    <span>Destino: {trip.destination}</span>
                    <span className="mx-2">•</span>
                    <span>Realização: Patitour Turismo Pedagógico</span>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-10">
                    <div className="bg-white/10 p-5 rounded-3xl backdrop-blur-md border border-white/10">
                      <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-1">Data da Viagem</p>
                      <p className="font-black text-xl">{trip.date}</p>
                    </div>
                    <div className="bg-white/10 p-5 rounded-3xl backdrop-blur-md border border-white/10">
                      <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-1">Horário Previsto</p>
                      <p className="font-black text-xl">{trip.startTime} às {trip.endTime}</p>
                    </div>
                  </div>

                  <div className="mt-6 bg-patitour-accent/20 border border-patitour-accent/30 p-4 rounded-2xl text-center">
                    <p className="text-sm font-black text-white uppercase tracking-tight">⚠️ Tolerância de espera no embarque: 15 minutos após o horário marcado.</p>
                  </div>
                </div>

                <div className="bg-[#fff9f1] p-8 rounded-[2rem] border border-amber-200">
                  <p className="text-sm font-black text-[#854d0e] leading-relaxed uppercase">
                    NÃO PREENCHA MAIS DE UMA VEZ ESTE CONTRATO, exceto se você tiver mais de um filho. Caso tenha mais de um filho, ao finalizar este cadastro você será direcionado para preencher o formulário novamente para o próximo ALUNO.
                  </p>
                </div>

                <div className="bg-white p-10 rounded-[2.5rem] shadow-sm space-y-12">
                  <section className="space-y-6">
                    <div className="bg-gray-50 p-8 rounded-3xl border border-gray-100">
                      <h4 className="text-[11px] font-black text-patitour-primary uppercase tracking-[0.2em] mb-6 flex items-center gap-3">
                        <span className="w-8 h-8 bg-patitour-primary text-white rounded-lg flex items-center justify-center">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>
                        </span>
                        ITENS INCLUSOS DA VIAGEM
                      </h4>
                      <div className="text-sm text-gray-600 whitespace-pre-wrap leading-relaxed font-medium">{trip.clauses.inclusions}</div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {trip.foodInfo && (
                        <div className="bg-[#fff9f4] p-8 rounded-3xl border border-[#fdecdb]">
                          <h4 className="text-[11px] font-black text-patitour-accent uppercase tracking-widest mb-4 flex items-center gap-3">
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h-2V2c-2.76 0-5 2.24-5 5v15h2.5v-6H13v6h2.5V2c2.76 0 5 2.24 5 5v15H23V7c0-3.87-3.13-7-7-7z"/></svg>
                            ALIMENTAÇÃO
                          </h4>
                          <p className="text-sm text-gray-700 leading-relaxed font-medium">{trip.foodInfo}</p>
                        </div>
                      )}
                      {trip.activitiesInfo && (
                        <div className="bg-[#f0f7ff] p-8 rounded-3xl border border-[#dbeafe]">
                          <h4 className="text-[11px] font-black text-blue-600 uppercase tracking-widest mb-4 flex items-center gap-3">
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm4.5-9h-9c-.28 0-.5.22-.5.5s.22.5.5.5h9c.28 0 .5-.22.5-.5s-.22-.5-.5-.5z"/></svg>
                            ATIVIDADES INCLUSAS
                          </h4>
                          <p className="text-sm text-gray-700 leading-relaxed font-medium">{trip.activitiesInfo}</p>
                        </div>
                      )}
                    </div>
                  </section>

                  <section className="space-y-6">
                    <h3 className="font-black text-gray-800 uppercase text-xs tracking-[0.2em] text-center">Regras de Investimento</h3>
                    <div className="bg-patitour-bgSuccess p-8 rounded-3xl border border-patitour-primary/10 text-center space-y-2">
                      <p className="text-xs font-black text-patitour-primary uppercase tracking-widest">Valor Total da Viagem</p>
                      <p className="text-4xl font-black text-patitour-primary">R$ {trip.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                    </div>

                    {trip.installments?.length > 0 && (
                      <div className="pt-4">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 text-center">Cronograma de Parcelamento</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {trip.installments.map((inst, i) => (
                            <div key={i} className="flex justify-between items-center bg-gray-50/50 p-4 rounded-2xl border border-gray-100">
                              <span className="text-[10px] font-black text-gray-500 uppercase">{i+1}ª PARCELA: <span className="text-gray-800 ml-1">{inst.date}</span></span>
                              <span className="font-black text-patitour-primary">R$ {inst.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </section>
                </div>
                
                <button onClick={nextStep} className="w-full bg-patitour-secondary text-white py-7 rounded-[2.5rem] font-black shadow-2xl hover:scale-[1.03] transition-all text-xl tracking-[0.2em] uppercase active:scale-95">INICIAR CADASTRO</button>
              </div>
            )}

            {step === 2 && (
              <div className="animate-slide-up space-y-6">
                <h2 className="text-3xl font-black text-gray-800">Dados do Aluno</h2>
                <div className="bg-white p-10 rounded-[2.5rem] shadow-sm space-y-6">
                  <div className="space-y-1">
                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Nome Completo do Aluno</label>
                    <input className={`w-full px-6 py-5 rounded-2xl border bg-gray-50 outline-none focus:bg-white focus:ring-4 transition-all text-lg font-bold ${errors.studentName ? 'border-red-500 ring-red-100' : 'border-gray-100 ring-patitour-primary/5'}`} value={formData.name || ''} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-1">
                      <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">CPF do Aluno</label>
                      <input className={`w-full px-6 py-5 rounded-2xl border bg-gray-50 outline-none font-mono text-lg font-bold ${errors.studentCpf ? 'border-red-500 ring-red-100 bg-red-50' : 'border-gray-100 ring-patitour-primary/5'}`} value={formData.cpf || ''} onChange={e => setFormData({ ...formData, cpf: formatCPF(e.target.value) })} placeholder="000.000.000-00" />
                      {errors.studentCpf && <p className="text-[10px] text-red-500 font-bold uppercase ml-1">CPF INVÁLIDO OU VAZIO</p>}
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Nascimento</label>
                      <input className="w-full px-6 py-5 rounded-2xl border border-gray-100 bg-gray-50 outline-none text-lg font-bold" value={formData.dob || ''} onChange={e => setFormData({ ...formData, dob: formatDate(e.target.value) })} placeholder="DD/MM/AAAA" />
                    </div>
                  </div>
                  <div className="space-y-4 pt-4">
                    <label className={`text-xs font-black uppercase tracking-widest ml-1 ${errors.studentClass ? 'text-red-500' : 'text-gray-400'}`}>Selecione a Turma</label>
                    <div className="flex flex-wrap gap-3">
                      {trip.allowedClasses.map(c => (
                        <button key={c} onClick={() => setFormData({ ...formData, studentClass: c })} className={`px-8 py-4 rounded-2xl font-black transition-all text-sm uppercase tracking-widest ${formData.studentClass === c ? 'bg-patitour-primary text-white shadow-xl scale-105' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'} ${errors.studentClass && formData.studentClass !== c ? 'border-2 border-red-200' : ''}`}>{c}</button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex gap-4">
                  <button onClick={prevStep} className="flex-1 bg-white text-gray-400 py-6 rounded-[2rem] font-black uppercase tracking-widest text-sm border border-gray-200">Voltar</button>
                  <button onClick={nextStep} className="flex-[2] bg-patitour-primary text-white py-6 rounded-[2rem] font-black shadow-xl uppercase tracking-widest">Próximo Passo</button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="animate-slide-up space-y-6">
                <h2 className="text-3xl font-black text-gray-800">Ficha Médica</h2>
                <div className="bg-white p-10 rounded-[2.5rem] shadow-sm space-y-8">
                  {[
                    { label: 'O aluno possui alguma Doença Pré-existente?', key: 'hasDisease', detailsKey: 'diseaseDetails', requiredIfYes: true },
                    { label: 'O aluno possui alguma Alergia?', key: 'hasAllergy', detailsKey: 'allergyDetails', requiredIfYes: true },
                    { label: 'O aluno possui alguma Restrição Alimentar?', key: 'hasDietRestriction', detailsKey: 'dietDetails', requiredIfYes: true },
                    { label: 'O aluno é PCD (Pessoa com Deficiência)?', key: 'isPCD', detailsKey: 'pcdDetails', requiredIfYes: false },
                  ].map(item => (
                    <div key={item.key} className="space-y-4">
                      <div className="flex justify-between items-center gap-4">
                        <p className="font-bold text-gray-700 leading-tight">{item.label}</p>
                        <div className="flex bg-gray-100 rounded-2xl p-1 shrink-0">
                          <button onClick={() => { setErrors({}); setFormData({...formData, medical: {...formData.medical, [item.key]: true} as any}); }} className={`px-6 py-2 rounded-xl text-xs font-black transition-all ${formData.medical?.[item.key as keyof typeof formData.medical] ? 'bg-white shadow-sm text-patitour-primary' : 'text-gray-400'}`}>SIM</button>
                          <button onClick={() => { setErrors({}); setFormData({...formData, medical: {...formData.medical, [item.key]: false, [item.detailsKey]: ''} as any}); }} className={`px-6 py-2 rounded-xl text-xs font-black transition-all ${!formData.medical?.[item.key as keyof typeof formData.medical] ? 'bg-white shadow-sm text-red-500' : 'text-gray-400'}`}>NÃO</button>
                        </div>
                      </div>
                      {formData.medical?.[item.key as keyof typeof formData.medical] && (
                        <div className="animate-slide-up space-y-1">
                          <input className={`w-full px-6 py-4 rounded-2xl border bg-patitour-bgSuccess outline-none focus:bg-white transition-all font-medium ${errors[item.detailsKey] ? 'border-red-500 bg-red-50' : 'border-patitour-primary/20'}`} placeholder="Especifique aqui o que for relevante..." value={(formData.medical as any)[item.detailsKey]} onChange={e => { setErrors({}); setFormData({...formData, medical: {...formData.medical, [item.detailsKey]: e.target.value} as any}); }} />
                          {errors[item.detailsKey] && <p className="text-[10px] text-red-500 font-bold uppercase ml-1">ESTE CAMPO É OBRIGATÓRIO SE "SIM"</p>}
                        </div>
                      )}
                    </div>
                  ))}
                  <div className="space-y-2 pt-4">
                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Observações Comportamentais</label>
                    <textarea className="w-full px-6 py-4 rounded-2xl border border-gray-100 bg-gray-50 outline-none focus:bg-white transition-all font-medium" placeholder="Alguma observação importante para os monitores?" rows={3} value={formData.medical?.behavioralInfo || ''} onChange={e => setFormData({ ...formData, medical: { ...formData.medical, behavioralInfo: e.target.value } as any })} />
                  </div>
                </div>
                <div className="flex gap-4">
                  <button onClick={prevStep} className="flex-1 bg-white text-gray-400 py-6 rounded-[2rem] font-black uppercase tracking-widest text-sm border border-gray-200">Voltar</button>
                  <button onClick={nextStep} className="flex-[2] bg-patitour-primary text-white py-6 rounded-[2rem] font-black shadow-xl uppercase tracking-widest">Continuar</button>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="animate-slide-up space-y-6">
                <h2 className="text-3xl font-black text-gray-800">Responsáveis</h2>
                <div className="bg-white p-10 rounded-[2.5rem] shadow-sm space-y-8">
                  <div className="space-y-6">
                    <h3 className="text-xs font-black text-patitour-primary uppercase tracking-[0.2em] border-b pb-4">Responsável Legal (Pai/Mãe/Tutor)</h3>
                    <input className={`w-full px-6 py-5 rounded-2xl border bg-gray-50 outline-none text-lg font-bold ${errors.legalName ? 'border-red-500 ring-red-100' : 'border-gray-50'}`} placeholder="Nome Completo" value={formData.guardianLegal?.name} onChange={e => setFormData({ ...formData, guardianLegal: { ...formData.guardianLegal, name: e.target.value } as any })} />
                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-1">
                        <input className={`w-full px-6 py-5 rounded-2xl border font-mono text-lg font-bold outline-none ${errors.legalCpf ? 'border-red-500 bg-red-50' : 'border-gray-50 bg-gray-50 focus:bg-white'}`} placeholder="CPF" value={formData.guardianLegal?.cpf} onChange={e => setFormData({ ...formData, guardianLegal: { ...formData.guardianLegal, cpf: formatCPF(e.target.value) } as any })} />
                        {errors.legalCpf && <p className="text-[10px] text-red-500 font-bold uppercase ml-1">CPF INVÁLIDO</p>}
                      </div>
                      <input className="w-full px-6 py-5 rounded-2xl border border-gray-50 bg-gray-50 outline-none text-lg font-bold" placeholder="RG" value={formData.guardianLegal?.rg} onChange={e => setFormData({ ...formData, guardianLegal: { ...formData.guardianLegal, rg: e.target.value } as any })} />
                    </div>
                    <input className="w-full px-6 py-5 rounded-2xl border border-gray-50 bg-gray-50 outline-none text-lg font-bold" placeholder="WhatsApp" value={formData.guardianLegal?.phone} onChange={e => setFormData({ ...formData, guardianLegal: { ...formData.guardianLegal, phone: formatPhone(e.target.value) } as any })} />
                    <input className="w-full px-6 py-5 rounded-2xl border border-gray-50 bg-gray-50 outline-none font-medium" placeholder="Endereço Completo (Rua, Nº, Bairro, Cidade)" value={formData.guardianLegal?.address} onChange={e => setFormData({ ...formData, guardianLegal: { ...formData.guardianLegal, address: e.target.value } as any })} />
                  </div>

                  <div className="pt-8 mt-8 border-t border-gray-100 space-y-6">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xs font-black text-patitour-accent uppercase tracking-[0.2em]">Responsável Financeiro</h3>
                      <button onClick={() => setFormData({ ...formData, guardianFinancial: { ...formData.guardianLegal } as any })} className="text-[10px] font-black text-patitour-primary uppercase border-2 border-patitour-primary/20 bg-patitour-bgSuccess px-4 py-2 rounded-xl hover:bg-patitour-primary hover:text-white transition-all">Mesmo que o Legal</button>
                    </div>
                    
                    <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100">
                      <p className="text-xs font-bold text-amber-800 italic leading-relaxed">
                        Atenção: Os dados abaixo devem ser obrigatoriamente do responsável que realizará o pagamento. Esta informação é fundamental para que possamos localizar e conciliar seus pagamentos corretamente em nosso sistema financeiro.
                      </p>
                    </div>

                    <input className={`w-full px-6 py-5 rounded-2xl border bg-gray-50 outline-none text-lg font-bold ${errors.financialName ? 'border-red-500 ring-red-100' : 'border-gray-50'}`} placeholder="Nome Completo do Pagador" value={formData.guardianFinancial?.name} onChange={e => setFormData({ ...formData, guardianFinancial: { ...formData.guardianFinancial, name: e.target.value } as any })} />
                    <div className="space-y-1">
                      <input className={`w-full px-6 py-5 rounded-2xl border font-mono text-lg font-bold outline-none ${errors.financialCpf ? 'border-red-500 bg-red-50' : 'border-gray-50 bg-gray-50 focus:bg-white'}`} placeholder="CPF do Pagador" value={formData.guardianFinancial?.cpf} onChange={e => setFormData({ ...formData, guardianFinancial: { ...formData.guardianFinancial, cpf: formatCPF(e.target.value) } as any })} />
                      {errors.financialCpf && <p className="text-[10px] text-red-500 font-bold uppercase ml-1">CPF INVÁLIDO</p>}
                    </div>
                  </div>
                </div>
                <div className="flex gap-4">
                  <button onClick={prevStep} className="flex-1 bg-white text-gray-400 py-6 rounded-[2rem] font-black uppercase tracking-widest text-sm border border-gray-200">Voltar</button>
                  <button onClick={nextStep} className="flex-[2] bg-patitour-primary text-white py-6 rounded-[2rem] font-black shadow-xl uppercase tracking-widest">Confirmar Dados</button>
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="animate-slide-up space-y-6">
                <h2 className="text-3xl font-black text-gray-800">Termos Jurídicos</h2>
                <div className="bg-white p-10 rounded-[2.5rem] shadow-sm space-y-10">
                  
                  <div className="bg-[#f0f7ff] p-8 rounded-[2rem] border border-blue-100 space-y-3">
                    <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Detalhes do Roteiro</p>
                    <h3 className="text-2xl font-black text-gray-800 leading-none uppercase">{trip.destination}</h3>
                    <div className="grid grid-cols-2 gap-4 text-sm font-bold text-gray-600">
                      <p>Escola: {trip.school}</p>
                      <p>Data: {trip.date}</p>
                      <p>Horário: {trip.startTime} às {trip.endTime}</p>
                      <p className="text-patitour-primary italic">Realização Patitour Turismo Pedagógico</p>
                    </div>
                  </div>

                  <div className="bg-patitour-bgSuccess p-10 rounded-[2.5rem] border border-patitour-primary/10 space-y-10">
                    <div className="border-b border-patitour-primary/10 pb-6">
                      <h3 className="text-xs font-black text-patitour-primary uppercase tracking-[0.2em] mb-6">Confirmação de Dados</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
                        <div className="space-y-4">
                          <div className="bg-white/50 p-4 rounded-2xl">
                            <p className="text-[9px] text-gray-400 font-black uppercase mb-1">Passageiro</p>
                            <p className="font-bold text-gray-800 text-base">{formData.name}</p>
                            <p className="text-xs text-gray-500">CPF: {formData.cpf} • Turma: {formData.studentClass}</p>
                          </div>
                          <div className="bg-white/50 p-4 rounded-2xl">
                            <p className="text-[9px] text-gray-400 font-black uppercase mb-1">Responsável Legal</p>
                            <p className="font-bold text-gray-800">{formData.guardianLegal?.name}</p>
                            <p className="text-xs text-gray-500">WhatsApp: {formData.guardianLegal?.phone}</p>
                          </div>
                        </div>
                        <div className="space-y-4">
                          <div className="bg-white/50 p-4 rounded-2xl">
                            <p className="text-[9px] text-gray-400 font-black uppercase mb-1">Responsável Financeiro</p>
                            <p className="font-bold text-gray-800">{formData.guardianFinancial?.name}</p>
                            <p className="text-xs text-gray-500">CPF do Pagador: {formData.guardianFinancial?.cpf}</p>
                          </div>
                          <div className="bg-white/50 p-4 rounded-2xl">
                            <p className="text-[9px] text-gray-400 font-black uppercase mb-1">Ficha Médica</p>
                            <p className="text-xs font-medium text-gray-700">
                              {formData.medical?.hasDisease ? `Doença: ${formData.medical.diseaseDetails}` : 'Sem doenças pré-existentes.'}<br/>
                              {formData.medical?.hasAllergy ? `Alergia: ${formData.medical.allergyDetails}` : 'Sem alergias registradas.'}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                       <h3 className="text-xs font-black text-patitour-primary uppercase tracking-[0.2em] mb-4">Serviços Contratados</h3>
                       <div className="bg-white/50 p-6 rounded-[2rem] space-y-4">
                          <div className="space-y-1">
                            <p className="text-[10px] text-gray-400 font-black uppercase">Itens Inclusos</p>
                            <p className="text-xs leading-relaxed">{trip.clauses.inclusions}</p>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                              <p className="text-[10px] text-gray-400 font-black uppercase">Alimentação</p>
                              <p className="text-xs leading-relaxed">{trip.foodInfo || 'Inclusa conforme roteiro'}</p>
                            </div>
                            <div className="space-y-1">
                              <p className="text-[10px] text-gray-400 font-black uppercase">Atividades</p>
                              <p className="text-xs leading-relaxed">{trip.activitiesInfo || 'Monitoria local especializada'}</p>
                            </div>
                          </div>
                       </div>
                    </div>

                    <div className="pt-6 border-t border-patitour-primary/10">
                      <div className="flex justify-between items-end mb-6">
                        <h3 className="text-xs font-black text-patitour-primary uppercase tracking-[0.2em]">Investimento e Parcelamento</h3>
                        <p className="text-3xl font-black text-patitour-primary">R$ {trip.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {trip.installments?.map((inst, i) => (
                          <div key={i} className="flex justify-between items-center bg-white/80 p-4 rounded-2xl border border-patitour-primary/5">
                            <span className="text-[10px] font-black text-gray-400 uppercase">{i+1}ª PARCELA: <span className="text-gray-800 ml-1">{inst.date}</span></span>
                            <span className="font-black text-patitour-primary">R$ {inst.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-12">
                    {[
                      { key: 'cancel', label: 'Política de Cancelamento e Reembolso', text: trip.clauses.cancellation },
                      { key: 'payment', label: 'Prazos e Cronograma de Pagamento', text: trip.clauses.payment },
                      { key: 'docs', label: 'Documentação Obrigatória para Embarque', text: trip.clauses.documentation },
                      { key: 'pcd', label: 'Política de Benefícios para PCD', text: trip.clauses.pcd },
                      { key: 'rules', label: 'Regras Gerais e de Conduta', text: trip.clauses.rules }
                    ].map(item => (
                      <div key={item.key} className="space-y-4 border-b border-gray-50 pb-8 last:border-0">
                        <h4 className="font-black text-gray-800 text-[11px] uppercase tracking-widest bg-gray-50 px-4 py-2 rounded-lg inline-block">{item.label}</h4>
                        <div className="text-sm text-gray-600 font-medium leading-relaxed whitespace-pre-wrap pl-2 italic border-l-4 border-patitour-primary/10">
                          {item.text}
                        </div>
                        <label className="flex items-center gap-4 cursor-pointer group mt-4">
                          <div className="relative">
                            <input type="checkbox" className="w-8 h-8 rounded-xl text-patitour-primary focus:ring-patitour-primary cursor-pointer border-2 border-gray-200 transition-all" checked={(acceptedTerms as any)[item.key]} onChange={e => setAcceptedTerms({ ...acceptedTerms, [item.key]: e.target.checked })} />
                          </div>
                          <span className="text-sm text-patitour-primary font-black uppercase tracking-tight group-hover:underline">Estou ciente e aceito este termo</span>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex gap-4">
                  <button onClick={prevStep} className="flex-1 bg-white text-gray-400 py-6 rounded-[2rem] font-black uppercase tracking-widest text-sm border border-gray-200">Voltar</button>
                  <button onClick={nextStep} disabled={!Object.values(acceptedTerms).every(Boolean)} className="flex-[2] bg-patitour-primary text-white py-6 rounded-[2rem] font-black shadow-xl disabled:opacity-50 uppercase tracking-widest">Ir para Assinatura</button>
                </div>
              </div>
            )}

            {step === 6 && (
              <div className="animate-slide-up space-y-6">
                <h2 className="text-3xl font-black text-gray-800">Assinatura Digital</h2>
                <div className="bg-white p-10 rounded-[2.5rem] shadow-sm space-y-6 text-center">
                  <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Assine dentro do quadro abaixo usando o dedo ou mouse</p>
                  <SignatureCanvas onSave={(data) => setSignature(data)} onClear={() => setSignature('')} />
                  <div className="bg-amber-50 p-4 rounded-2xl border border-amber-100">
                    <p className="text-xs text-amber-700 font-bold leading-relaxed italic">"Ao assinar, você confirma a veracidade de todas as informações prestadas e aceita os termos contratuais desta viagem escolar."</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <button onClick={prevStep} className="flex-1 bg-white text-gray-400 py-6 rounded-[2rem] font-black uppercase tracking-widest text-sm border border-gray-200">Voltar</button>
                  <button onClick={handleFinish} className="flex-[2] bg-patitour-secondary text-white py-6 rounded-[2rem] font-black shadow-xl uppercase tracking-widest active:scale-95 transition-all">FINALIZAR E CONTINUAR</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CONTRATO OFICIAL PARA PDF (VISÍVEL APENAS NA IMPRESSÃO) */}
      <div className="print-only contract-page p-10 font-serif text-[10.5pt] leading-tight text-justify bg-white">
        <div className="flex justify-between items-center mb-10 border-b-2 border-patitour-primary pb-6">
          <img src={LOGO_URL} alt="Patitour" className="h-16" />
          <div className="text-right uppercase">
            <h1 className="text-xl font-bold">Contrato de Viagem Escolar</h1>
            <p className="text-[9px] font-bold tracking-widest text-gray-500">Patitour Turismo Pedagógico & Experiências</p>
          </div>
        </div>

        <section className="mb-6 bg-gray-50 p-6 rounded-xl border border-gray-200">
          <h2 className="text-xs font-bold uppercase mb-4 border-b border-gray-300 pb-2 tracking-[0.15em]">I. Detalhes do Roteiro</h2>
          <div className="grid grid-cols-2 gap-4">
            <p><strong>Destino:</strong> {trip.destination}</p>
            <p><strong>Escola:</strong> {trip.school}</p>
            <p><strong>Data:</strong> {trip.date} ({trip.startTime} às {trip.endTime})</p>
            <p><strong>Investimento Total:</strong> R$ {trip.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
          </div>
        </section>

        <section className="mb-6">
          <h2 className="text-xs font-bold uppercase mb-3 border-b border-gray-300 pb-2 tracking-[0.15em] text-patitour-primary">II. Itens Inclusos, Alimentação e Atividades</h2>
          <div className="bg-gray-50/50 p-4 rounded-xl border border-gray-100">
            <div className="whitespace-pre-wrap text-[9.5pt] mb-4"><strong>ITENS INCLUSOS:</strong><br/>{trip.clauses.inclusions}</div>
            {trip.foodInfo && <div className="mb-4"><strong>ALIMENTAÇÃO:</strong><br/>{trip.foodInfo}</div>}
            {trip.activitiesInfo && <div><strong>ATIVIDADES:</strong><br/>{trip.activitiesInfo}</div>}
          </div>
        </section>

        <section className="mb-6 bg-gray-50 p-6 rounded-xl border border-gray-200">
          <h2 className="text-xs font-bold uppercase mb-3 border-b border-gray-300 pb-2 tracking-[0.15em]">III. Identificação do Passageiro</h2>
          <div className="grid grid-cols-2 gap-2">
            <p><strong>Nome:</strong> {formData.name || 'TESTE ALUNO'}</p>
            <p><strong>CPF:</strong> {formData.cpf || '000.000.000-00'}</p>
            <p><strong>Turma:</strong> {formData.studentClass || 'N/A'}</p>
            <p><strong>Responsável Legal:</strong> {formData.guardianLegal?.name || 'N/A'}</p>
            <p><strong>Responsável Financeiro:</strong> {formData.guardianFinancial?.name || 'N/A'} (CPF: {formData.guardianFinancial?.cpf || 'N/A'})</p>
          </div>
        </section>

        <section className="mb-6">
          <h2 className="text-xs font-bold uppercase mb-3 border-b border-gray-300 pb-2 tracking-[0.15em]">IV. Ficha Médica</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[9pt]">
            <p><strong>Doenças:</strong> {formData.medical?.hasDisease ? formData.medical.diseaseDetails : 'Nenhuma'}</p>
            <p><strong>Alergias:</strong> {formData.medical?.hasAllergy ? formData.medical.allergyDetails : 'Nenhuma'}</p>
            <p><strong>Restrições:</strong> {formData.medical?.hasDietRestriction ? formData.medical.dietDetails : 'Nenhuma'}</p>
            <p><strong>PCD:</strong> {formData.medical?.isPCD ? (formData.medical.pcdDetails || 'SIM') : 'NÃO'}</p>
            {formData.medical?.behavioralInfo && <p className="col-span-2"><strong>Observações:</strong> {formData.medical.behavioralInfo}</p>}
          </div>
        </section>

        <section className="mb-6">
          <h2 className="text-xs font-bold uppercase mb-3 border-b border-gray-300 pb-2 tracking-[0.15em]">V. Cláusulas Jurídicas</h2>
          <div className="space-y-4 text-[9pt] leading-normal">
            <p><strong>CANCELAMENTO:</strong> {trip.clauses.cancellation}</p>
            <p><strong>PAGAMENTO:</strong> {trip.clauses.payment}</p>
            {trip.installments?.length > 0 && (
              <div className="p-3 bg-gray-50 rounded border border-gray-200">
                <strong>CRONOGRAMA DE PAGAMENTO:</strong><br/>
                {trip.installments.map((inst, i) => `${i+1}ª: ${inst.date} (R$ ${inst.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })})`).join(' | ')}
              </div>
            )}
            <p><strong>REGRAS GERAIS:</strong> {trip.clauses.rules}</p>
            <p><strong>DOCUMENTAÇÃO:</strong> {trip.clauses.documentation}</p>
          </div>
        </section>

        <div className="mt-12 pt-10 border-t border-gray-300 text-center">
          <p className="text-[10pt] mb-2 font-bold uppercase tracking-widest">{formData.guardianLegal?.name || 'Assinatura do Responsável'}</p>
          {signature && <img src={signature} alt="Assinatura" className="mx-auto h-24 mb-4" />}
          <div className="mt-2 border-t border-black w-64 mx-auto pt-2">
            <p className="text-[7pt] text-gray-500 italic">Documento assinado digitalmente em {new Date().toLocaleDateString('pt-BR')} às {new Date().toLocaleTimeString('pt-BR')}</p>
          </div>
        </div>
      </div>
    </>
  );
};

export default ClientWizard;
