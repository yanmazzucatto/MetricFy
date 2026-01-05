import React, { createContext, useContext, useState, ReactNode } from 'react';
import { BusinessCategory, BusinessProfile, OnboardingAnswers } from '@/types/business';

interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  onboarded: boolean;
  businessProfile?: BusinessProfile;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  signup: (email: string, password: string, name: string) => Promise<void>;
  completeOnboarding: (answers: OnboardingAnswers) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function calculateCategory(answers: OnboardingAnswers): BusinessProfile {
  const total = answers.transactionVolume + answers.teamSize + answers.revenueModel + answers.fiscalControl;
  const score = total / 4;

  let category: BusinessCategory;
  let plan: 'starter' | 'growth' | 'scale' | 'enterprise';

  if (score <= 1.5) {
    category = 'essential';
    plan = 'starter';
  } else if (score <= 2.2) {
    category = 'growth';
    plan = 'growth';
  } else if (score <= 2.7) {
    category = 'expansion';
    plan = 'scale';
  } else {
    category = 'enterprise';
    plan = 'enterprise';
  }

  return { category, score, plan };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock user - in production this would come from backend
    setUser({
      id: '1',
      email,
      name: email.split('@')[0],
      onboarded: false
    });
    setIsLoading(false);
  };

  const logout = () => {
    setUser(null);
  };

  const signup = async (email: string, password: string, name: string) => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setUser({
      id: '1',
      email,
      name,
      onboarded: false
    });
    setIsLoading(false);
  };

  const completeOnboarding = (answers: OnboardingAnswers) => {
    if (!user) return;
    
    const businessProfile = calculateCategory(answers);
    setUser({
      ...user,
      onboarded: true,
      businessProfile
    });
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      isLoading,
      login,
      logout,
      signup,
      completeOnboarding
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
