import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, TrendingUp, Building2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AppLayout } from '@/components/layout/AppLayout';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export default function ValuationCalculator() {
  const [arr, setArr] = useState(1200000);
  const [ebitda, setEbitda] = useState(300000);
  const [crescimentoAnual, setCrescimentoAnual] = useState(50);
  const [churnAnual, setChurnAnual] = useState(10);
  const [metodo, setMetodo] = useState('receita');

  // Múltiplos base
  const getMultiploReceita = () => {
    let multiplo = 5; // Base para SaaS
    if (crescimentoAnual >= 100) multiplo += 5;
    else if (crescimentoAnual >= 50) multiplo += 3;
    else if (crescimentoAnual >= 25) multiplo += 1;
    
    if (churnAnual <= 5) multiplo += 2;
    else if (churnAnual <= 10) multiplo += 1;
    else if (churnAnual > 20) multiplo -= 2;
    
    return { min: Math.max(multiplo - 2, 2), max: multiplo + 2 };
  };

  const getMultiploEbitda = () => {
    let multiplo = 8;
    if (crescimentoAnual >= 50) multiplo += 4;
    else if (crescimentoAnual >= 25) multiplo += 2;
    
    return { min: Math.max(multiplo - 3, 4), max: multiplo + 3 };
  };

  const multiploReceita = getMultiploReceita();
  const multiploEbitda = getMultiploEbitda();

  const valuationReceita = {
    min: arr * multiploReceita.min,
    max: arr * multiploReceita.max,
  };

  const valuationEbitda = {
    min: ebitda * multiploEbitda.min,
    max: ebitda * multiploEbitda.max,
  };

  const valuation = metodo === 'receita' ? valuationReceita : valuationEbitda;
  const multiplo = metodo === 'receita' ? multiploReceita : multiploEbitda;

  const formatCurrency = (value: number) => {
    if (value >= 1000000) {
      return `R$ ${(value / 1000000).toFixed(1)}M`;
    }
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  const fatores = [
    { label: 'Crescimento YoY', value: `${crescimentoAnual}%`, impact: crescimentoAnual >= 50 ? '+' : crescimentoAnual >= 25 ? '=' : '-' },
    { label: 'Churn Anual', value: `${churnAnual}%`, impact: churnAnual <= 5 ? '+' : churnAnual <= 10 ? '=' : '-' },
    { label: 'Net Revenue Retention', value: churnAnual <= 10 ? '>100%' : '<100%', impact: churnAnual <= 10 ? '+' : '-' },
    { label: 'Margem Bruta', value: ebitda > 0 ? `${((ebitda / arr) * 100).toFixed(0)}%` : '-', impact: (ebitda / arr) > 0.2 ? '+' : '=' },
  ];

  return (
    <AppLayout title="Valuation">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-6"
      >
        {/* Header */}
        <motion.div variants={itemVariants} className="flex items-center gap-4">
          <Link to="/calculadoras">
            <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </div>
          </Link>
          <div>
            <h2 className="font-display text-2xl font-bold">Valuation</h2>
            <p className="text-muted-foreground">Estimativa de valor da sua empresa</p>
          </div>
        </motion.div>

        {/* Resultado Principal */}
        <motion.div variants={itemVariants}>
          <Card className="p-6 bg-gradient-to-br from-chart-1/10 to-chart-2/10 border-none">
            <div className="flex items-center gap-3 mb-4">
              <Building2 className="w-8 h-8 text-chart-1" />
              <div>
                <p className="text-sm text-muted-foreground">Valuation Estimado</p>
                <p className="text-3xl font-display font-bold">
                  {formatCurrency(valuation.min)} - {formatCurrency(valuation.max)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <TrendingUp className="w-4 h-4" />
              <span>Múltiplo: {multiplo.min}x - {multiplo.max}x</span>
            </div>
          </Card>
        </motion.div>

        {/* Método de Cálculo */}
        <motion.div variants={itemVariants}>
          <Tabs value={metodo} onValueChange={setMetodo}>
            <TabsList className="w-full">
              <TabsTrigger value="receita" className="flex-1">Múltiplo de Receita</TabsTrigger>
              <TabsTrigger value="ebitda" className="flex-1">Múltiplo de EBITDA</TabsTrigger>
            </TabsList>
            <TabsContent value="receita" className="mt-4">
              <Card className="p-4">
                <p className="text-sm text-muted-foreground">
                  Método mais comum para SaaS e empresas de alto crescimento. 
                  Múltiplos variam de 2x a 15x dependendo de crescimento e retenção.
                </p>
              </Card>
            </TabsContent>
            <TabsContent value="ebitda" className="mt-4">
              <Card className="p-4">
                <p className="text-sm text-muted-foreground">
                  Método tradicional baseado em lucratividade. 
                  Mais usado para empresas maduras e rentáveis.
                </p>
              </Card>
            </TabsContent>
          </Tabs>
        </motion.div>

        {/* Inputs */}
        <motion.div variants={itemVariants}>
          <Card className="p-6">
            <h3 className="font-display font-semibold mb-4">Dados da Empresa</h3>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="arr">ARR (R$)</Label>
                  <Input
                    id="arr"
                    type="number"
                    value={arr}
                    onChange={(e) => setArr(Number(e.target.value))}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="ebitda">EBITDA (R$)</Label>
                  <Input
                    id="ebitda"
                    type="number"
                    value={ebitda}
                    onChange={(e) => setEbitda(Number(e.target.value))}
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="crescimento">Crescimento Anual (%)</Label>
                  <Input
                    id="crescimento"
                    type="number"
                    value={crescimentoAnual}
                    onChange={(e) => setCrescimentoAnual(Number(e.target.value))}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="churn">Churn Anual (%)</Label>
                  <Input
                    id="churn"
                    type="number"
                    value={churnAnual}
                    onChange={(e) => setChurnAnual(Number(e.target.value))}
                    className="mt-1"
                  />
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Fatores de Ajuste */}
        <motion.div variants={itemVariants}>
          <Card className="p-6">
            <h3 className="font-display font-semibold mb-4">Fatores de Ajuste</h3>
            <div className="space-y-3">
              {fatores.map((fator, index) => (
                <div key={index} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <span className="text-muted-foreground">{fator.label}</span>
                  <div className="flex items-center gap-3">
                    <span className="font-medium">{fator.value}</span>
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold ${
                      fator.impact === '+' ? 'bg-emerald-500/20 text-emerald-500' :
                      fator.impact === '-' ? 'bg-destructive/20 text-destructive' :
                      'bg-muted text-muted-foreground'
                    }`}>
                      {fator.impact}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>

        {/* Disclaimer */}
        <motion.div variants={itemVariants}>
          <p className="text-xs text-muted-foreground text-center">
            Esta é uma estimativa baseada em múltiplos de mercado. 
            Valuations reais dependem de due diligence, negociação e condições de mercado.
          </p>
        </motion.div>
      </motion.div>
    </AppLayout>
  );
}
