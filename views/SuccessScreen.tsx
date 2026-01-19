
import React from 'react';
import { LOGO_URL, COLORS } from '../constants';

interface SuccessScreenProps {
  studentName: string;
  asaasLink: string;
  onReset: () => void;
}

const SuccessScreen: React.FC<SuccessScreenProps> = ({ studentName, asaasLink, onReset }) => {
  const handleDownloadPDF = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-patitour-primary flex flex-col items-center p-4 md:p-10 text-center font-sans no-print overflow-visible">
      <div className="bg-white p-8 md:p-12 rounded-[3.5rem] shadow-2xl max-w-xl w-full animate-slide-up relative my-auto">
        
        {/* Ícone de Sucesso Superior */}
        <div className="flex justify-center mb-10">
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center text-green-500 text-5xl shadow-inner">
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>
        
        <h1 className="text-4xl font-black text-gray-800 mb-6 tracking-tight uppercase leading-none">CONTRATO RECEBIDO!</h1>
        <p className="text-gray-500 mb-10 leading-relaxed text-lg font-medium">
          Os dados do aluno <strong className="text-gray-800 uppercase">{studentName}</strong> foram registrados com sucesso. O PDF do contrato já está disponível para baixar.
        </p>

        {/* Botão de Download PDF */}
        <button 
          onClick={handleDownloadPDF}
          className="w-full mb-8 bg-blue-600 hover:bg-blue-700 text-white py-6 rounded-2xl font-black shadow-xl flex items-center justify-center gap-3 transition-all uppercase tracking-widest text-sm active:scale-95"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
          BAIXAR MEU CONTRATO (PDF)
        </button>

        {/* Box de Pagamento Seguro */}
        <div className="bg-[#f0f9f1] p-8 rounded-[2rem] border border-green-100 mb-8 space-y-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-black text-gray-800 tracking-tight uppercase">PAGAMENTO SEGURO</h2>
            <p className="text-sm font-black text-green-600 leading-tight">
              Clique abaixo para realizar o pagamento via Asaas<br/>(Boleto ou Pix).
            </p>
          </div>
          <a
            href={asaasLink}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full bg-[#1a3a22] text-white py-6 rounded-2xl font-black shadow-xl hover:scale-[1.03] transition-all text-base tracking-widest uppercase active:scale-95"
          >
            PAGAR AGORA (ASAAS)
          </a>
        </div>

        {/* Box de Alerta/Atenção */}
        <div className="bg-[#fff9f1] p-6 rounded-3xl border border-amber-100 mb-8">
          <p className="text-[11px] font-black text-[#854d0e] leading-relaxed uppercase tracking-widest">
            ATENÇÃO: ANTES DE CADASTRAR O PRÓXIMO ALUNO, CONCLUA O PAGAMENTO DESTE CONTRATO PARA GARANTIR A VAGA.
          </p>
        </div>

        {/* Botões de Navegação */}
        <div className="space-y-6">
          <button
            onClick={onReset}
            className="w-full bg-[#1e293b] text-white py-6 rounded-2xl font-black shadow-xl hover:bg-slate-900 transition-all text-sm tracking-widest uppercase active:scale-95"
          >
            TENHO MAIS UM FILHO, VOLTAR AO INÍCIO
          </button>
          
          <button
            onClick={onReset}
            className="text-gray-400 hover:text-gray-800 font-black text-[11px] uppercase tracking-[0.2em] flex items-center justify-center gap-2 mx-auto transition-all group"
          >
            <svg className="w-4 h-4 transition-transform group-hover:-translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            VOLTAR AO INÍCIO
          </button>
        </div>
        
        <div className="mt-12 flex justify-center">
          <img src={LOGO_URL} alt="Patitour" className="h-10 opacity-10 grayscale" />
        </div>
      </div>
    </div>
  );
};

export default SuccessScreen;
