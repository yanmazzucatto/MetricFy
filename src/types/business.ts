export type BusinessCategory = 'essential' | 'growth' | 'expansion' | 'enterprise';

export interface OnboardingAnswers {
  transactionVolume: number;
  teamSize: number;
  revenueModel: number;
  fiscalControl: number;
}

export interface BusinessProfile {
  category: BusinessCategory;
  score: number;
  plan: 'starter' | 'growth' | 'scale' | 'enterprise';
}

export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  description: string;
  category: string;
  date: string;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone?: string;
  segment: 'active' | 'at_risk' | 'inactive';
  healthScore: number;
  ltv: number;
  lastInteraction: string;
  createdAt: string;
}

export interface Goal {
  id: string;
  title: string;
  target: number;
  current: number;
  unit: string;
  deadline: string;
}

export interface DashboardMetrics {
  mrr: number;
  mrrGrowth: number;
  totalClients: number;
  newClients: number;
  churnRate: number;
  runway: number;
  revenue: number;
  expenses: number;
  profit: number;
}

export const CATEGORY_CONFIG: Record<BusinessCategory, {
  label: string;
  icon: string;
  color: string;
  description: string;
}> = {
  essential: {
    label: 'Essencial',
    icon: '🌱',
    color: 'text-emerald-500',
    description: 'MEI, Freelancer'
  },
  growth: {
    label: 'Crescimento',
    icon: '🌿',
    color: 'text-green-500',
    description: 'Pequena empresa'
  },
  expansion: {
    label: 'Expansão',
    icon: '🌳',
    color: 'text-teal-500',
    description: 'Startup/Scale'
  },
  enterprise: {
    label: 'Enterprise',
    icon: '🏔️',
    color: 'text-blue-500',
    description: 'Média/Grande empresa'
  }
};

export const PLAN_PRICING = {
  starter: { price: 49, users: 2, category: 'essential' as BusinessCategory },
  growth: { price: 149, users: 10, category: 'growth' as BusinessCategory },
  scale: { price: 449, users: 50, category: 'expansion' as BusinessCategory },
  enterprise: { price: 0, users: Infinity, category: 'enterprise' as BusinessCategory }
};
