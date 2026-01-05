import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Check, Building2, Users, DollarSign, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useAuth } from '@/contexts/AuthContext';
import { CATEGORY_CONFIG, PLAN_PRICING, type OnboardingAnswers } from '@/types/business';

const questions = [
  {
    id: 'transactionVolume',
    icon: DollarSign,
    title: 'Volume de transações por mês',
    subtitle: 'Quantas movimentações financeiras você processa mensalmente?',
    options: [
      { value: 1, label: 'Menos de 100', description: 'Poucas transações mensais' },
      { value: 2, label: '100 a 1.000', description: 'Volume moderado' },
      { value: 3, label: 'Mais de 1.000', description: 'Alto volume de operações' },
    ],
  },
  {
    id: 'teamSize',
    icon: Users,
    title: 'Tamanho da equipe',
    subtitle: 'Quantas pessoas fazem parte do seu time?',
    options: [
      { value: 1, label: 'Solo', description: 'Trabalho sozinho ou com 1 sócio' },
      { value: 2, label: '2 a 20 pessoas', description: 'Equipe pequena a média' },
      { value: 3, label: 'Mais de 20', description: 'Equipe grande' },
    ],
  },
  {
    id: 'revenueModel',
    icon: Building2,
    title: 'Modelo de receita',
    subtitle: 'Como sua empresa gera receita?',
    options: [
      { value: 1, label: 'Simples', description: 'Vendas únicas ou serviços pontuais' },
      { value: 2, label: 'Misto', description: 'Combina vendas e serviços' },
      { value: 3, label: 'Recorrente', description: 'Assinaturas ou contratos' },
    ],
  },
  {
    id: 'fiscalControl',
    icon: FileText,
    title: 'Controle fiscal',
    subtitle: 'Qual o nível de controle fiscal que você precisa?',
    options: [
      { value: 1, label: 'Básico', description: 'Apenas o essencial' },
      { value: 2, label: 'Médio', description: 'Relatórios e notas fiscais' },
      { value: 3, label: 'Completo', description: 'Contabilidade detalhada' },
    ],
  },
];

export default function Onboarding() {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<OnboardingAnswers>>({});
  const [showResult, setShowResult] = useState(false);
  const navigate = useNavigate();
  const { completeOnboarding } = useAuth();

  const currentQuestion = questions[currentStep];
  const progress = ((currentStep + 1) / questions.length) * 100;

  const handleAnswer = (value: number) => {
    const newAnswers = {
      ...answers,
      [currentQuestion.id]: value,
    };
    setAnswers(newAnswers);

    setTimeout(() => {
      if (currentStep < questions.length - 1) {
        setCurrentStep(currentStep + 1);
      } else {
        setShowResult(true);
      }
    }, 300);
  };

  const getCategory = () => {
    const total = Object.values(answers).reduce((sum, val) => sum + (val || 0), 0);
    const score = total / 4;

    if (score <= 1.5) return 'essential';
    if (score <= 2.2) return 'growth';
    if (score <= 2.7) return 'expansion';
    return 'enterprise';
  };

  const handleStart = () => {
    completeOnboarding(answers as OnboardingAnswers);
    navigate('/dashboard');
  };

  const category = getCategory();
  const categoryConfig = CATEGORY_CONFIG[category];
  const planKey = category === 'essential' ? 'starter' 
    : category === 'growth' ? 'growth'
    : category === 'expansion' ? 'scale'
    : 'enterprise';
  const planInfo = PLAN_PRICING[planKey];

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <AnimatePresence mode="wait">
          {!showResult ? (
            <motion.div
              key="questions"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              {/* Progress Header */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">
                    Pergunta {currentStep + 1} de {questions.length}
                  </span>
                  <span className="text-sm font-medium">{Math.round(progress)}%</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>

              {/* Question */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStep}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl gradient-primary mb-6 shadow-glow">
                      <currentQuestion.icon className="w-8 h-8 text-primary-foreground" />
                    </div>
                    <h2 className="font-display text-2xl md:text-3xl font-bold mb-2">
                      {currentQuestion.title}
                    </h2>
                    <p className="text-muted-foreground">{currentQuestion.subtitle}</p>
                  </div>

                  {/* Options */}
                  <div className="grid gap-4">
                    {currentQuestion.options.map((option) => {
                      const isSelected = answers[currentQuestion.id as keyof OnboardingAnswers] === option.value;
                      
                      return (
                        <motion.div
                          key={option.value}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <Card
                            variant={isSelected ? 'primary' : 'interactive'}
                            className="p-6 cursor-pointer"
                            onClick={() => handleAnswer(option.value)}
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <h3 className="font-semibold text-lg mb-1">{option.label}</h3>
                                <p className={isSelected ? 'text-primary-foreground/80' : 'text-muted-foreground'}>
                                  {option.description}
                                </p>
                              </div>
                              {isSelected && (
                                <motion.div
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  className="w-8 h-8 rounded-full bg-primary-foreground/20 flex items-center justify-center"
                                >
                                  <Check className="w-5 h-5" />
                                </motion.div>
                              )}
                            </div>
                          </Card>
                        </motion.div>
                      );
                    })}
                  </div>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          ) : (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="text-center"
            >
              <div className="mb-8">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                  className="text-7xl mb-4"
                >
                  {categoryConfig.icon}
                </motion.div>
                <h2 className="font-display text-3xl md:text-4xl font-bold mb-2">
                  Seu perfil: <span className={categoryConfig.color}>{categoryConfig.label}</span>
                </h2>
                <p className="text-muted-foreground text-lg">{categoryConfig.description}</p>
              </div>

              <Card variant="gradient" className="p-8 mb-8">
                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="text-left">
                    <p className="text-sm text-muted-foreground mb-1">Plano recomendado</p>
                    <h3 className="font-display text-2xl font-bold capitalize">{planKey}</h3>
                    <p className="text-muted-foreground">
                      Até {planInfo.users === Infinity ? 'ilimitados' : planInfo.users} usuários
                    </p>
                  </div>
                  <div className="text-center md:text-right">
                    {planInfo.price > 0 ? (
                      <>
                        <p className="text-sm text-muted-foreground mb-1">A partir de</p>
                        <p className="font-display text-3xl font-bold">
                          R$ {planInfo.price}<span className="text-lg font-normal text-muted-foreground">/mês</span>
                        </p>
                      </>
                    ) : (
                      <p className="font-display text-xl font-bold text-primary">Sob consulta</p>
                    )}
                  </div>
                </div>
              </Card>

              <Button variant="hero" size="xl" onClick={handleStart}>
                Começar agora
                <ArrowRight className="w-5 h-5" />
              </Button>

              <p className="mt-4 text-sm text-muted-foreground">
                Você pode alterar seu plano a qualquer momento nas configurações
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
