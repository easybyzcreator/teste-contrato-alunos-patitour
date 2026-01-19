
export type AuthRole = 'admin' | 'assistant' | null;

export interface MedicalInfo {
  hasDisease: boolean;
  diseaseDetails: string;
  hasAllergy: boolean;
  allergyDetails: string;
  hasDietRestriction: boolean;
  dietDetails: string;
  isPCD: boolean;
  pcdDetails: string;
  behavioralInfo: string;
}

export interface Guardian {
  name: string;
  cpf: string;
  rg?: string;
  phone: string;
  address: string;
}

export interface Student {
  id: string;
  tripId: string;
  status: 'pago' | 'pendente';
  name: string;
  cpf: string;
  dob: string;
  studentClass: string;
  medical: MedicalInfo;
  guardianLegal: Guardian;
  guardianFinancial: Guardian;
  signature: string; // Base64
  createdAt: string;
}

export interface Installment {
  date: string;
  amount: number;
}

export interface Trip {
  id: string;
  shortId: string;
  title: string;
  school: string;
  destination: string;
  date: string;
  startTime: string;
  endTime: string;
  allowedClasses: string[];
  price: number;
  asaasLink: string;
  installments: Installment[];
  foodInfo: string;
  activitiesInfo: string;
  clauses: {
    inclusions: string;
    payment: string;
    cancellation: string;
    pcd: string;
    rules: string;
    documentation: string;
  };
}
