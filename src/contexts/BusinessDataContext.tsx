import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';

export interface FinancialData {
  mrr: number;
  mrrGrowth: number;
  revenue: number;
  expenses: number;
  profit: number;
  profitMargin: number;
  cashBalance: number;
  burnRate: number;
  margins: {
    bruta: number;
    contribuicao: number;
    ebitda: number;
    liquida: number;
  };
}

export interface ClientData {
  totalClients: number;
  newClients: number;
  churnRate: number;
  nps: number;
}

export interface GoalData {
  target: number;
  current: number;
  progress: number;
}

export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  description: string;
  amount: number;
  category: string;
  date: string;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  segment: 'active' | 'at_risk' | 'inactive';
  healthScore: number;
  ltv: number;
  lastInteraction: string;
}

interface BusinessDataContextType {
  financial: FinancialData;
  clients: ClientData;
  goal: GoalData;
  transactions: Transaction[];
  clientList: Client[];
  updateFinancial: (data: Partial<FinancialData>) => void;
  updateClients: (data: Partial<ClientData>) => void;
  updateGoal: (data: Partial<GoalData>) => void;
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  addClient: (client: Omit<Client, 'id'>) => void;
  updateClient: (id: string, data: Partial<Client>) => void;
  deleteClient: (id: string) => void;
}

const defaultFinancial: FinancialData = {
  mrr: 0,
  mrrGrowth: 0,
  revenue: 0,
  expenses: 0,
  profit: 0,
  profitMargin: 0,
  cashBalance: 0,
  burnRate: 0,
  margins: {
    bruta: 0,
    contribuicao: 0,
    ebitda: 0,
    liquida: 0,
  },
};

const defaultClients: ClientData = {
  totalClients: 0,
  newClients: 0,
  churnRate: 0,
  nps: 0,
};

const defaultGoal: GoalData = {
  target: 100000,
  current: 0,
  progress: 0,
};

const BusinessDataContext = createContext<BusinessDataContextType | undefined>(undefined);

const STORAGE_KEY = 'metricflow_business_data';

export function BusinessDataProvider({ children }: { children: ReactNode }) {
  const [financial, setFinancial] = useState<FinancialData>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.financial || defaultFinancial;
    }
    return defaultFinancial;
  });

  const [clients, setClients] = useState<ClientData>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.clients || defaultClients;
    }
    return defaultClients;
  });

  const [goal, setGoal] = useState<GoalData>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.goal || defaultGoal;
    }
    return defaultGoal;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.transactions || [];
    }
    return [];
  });

  const [clientList, setClientList] = useState<Client[]>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.clientList || [];
    }
    return [];
  });

  // Save to localStorage whenever data changes
  useEffect(() => {
    const data = { financial, clients, goal, transactions, clientList };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [financial, clients, goal, transactions, clientList]);

  const updateFinancial = (data: Partial<FinancialData>) => {
    setFinancial(prev => {
      const updated = { ...prev, ...data };
      // Auto-calculate derived values
      updated.profit = updated.revenue - updated.expenses;
      updated.profitMargin = updated.revenue > 0 ? (updated.profit / updated.revenue) * 100 : 0;
      return updated;
    });
  };

  const updateClients = (data: Partial<ClientData>) => {
    setClients(prev => ({ ...prev, ...data }));
  };

  const updateGoal = (data: Partial<GoalData>) => {
    setGoal(prev => {
      const updated = { ...prev, ...data };
      updated.progress = updated.target > 0 ? (updated.current / updated.target) * 100 : 0;
      return updated;
    });
  };

  const addTransaction = (transaction: Omit<Transaction, 'id'>) => {
    const newTransaction = { ...transaction, id: crypto.randomUUID() };
    setTransactions(prev => [newTransaction, ...prev]);
    
    // Auto-update financial data
    if (transaction.type === 'income') {
      updateFinancial({ revenue: financial.revenue + transaction.amount });
    } else {
      updateFinancial({ expenses: financial.expenses + Math.abs(transaction.amount) });
    }
  };

  const addClient = (client: Omit<Client, 'id'>) => {
    const newClient = { ...client, id: crypto.randomUUID() };
    setClientList(prev => [newClient, ...prev]);
    updateClients({ totalClients: clients.totalClients + 1 });
  };

  const updateClient = (id: string, data: Partial<Client>) => {
    setClientList(prev => prev.map(c => c.id === id ? { ...c, ...data } : c));
  };

  const deleteClient = (id: string) => {
    setClientList(prev => prev.filter(c => c.id !== id));
    updateClients({ totalClients: Math.max(0, clients.totalClients - 1) });
  };

  return (
    <BusinessDataContext.Provider value={{
      financial,
      clients,
      goal,
      transactions,
      clientList,
      updateFinancial,
      updateClients,
      updateGoal,
      addTransaction,
      addClient,
      updateClient,
      deleteClient,
    }}>
      {children}
    </BusinessDataContext.Provider>
  );
}

export function useBusinessData() {
  const context = useContext(BusinessDataContext);
  if (context === undefined) {
    throw new Error('useBusinessData must be used within a BusinessDataProvider');
  }
  return context;
}
