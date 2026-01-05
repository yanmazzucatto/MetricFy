import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, BarChart3, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AppLayout } from '@/components/layout/AppLayout';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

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

export default function ProjecaoCalculator() {
  const [receitaAtual, setReceitaAtual] = useState(50000);
  const [crescimentoBase, setCrescimentoBase] = useState(10);
  const [meses, setMeses] = useState(12);
  const [cenario, setCenario] = useState('base');

  const getCrescimento = () => {
    switch (cenario) {
      case 'pessimista': return crescimentoBase * 0.5;
      case 'otimista': return crescimentoBase * 1.5;
      default: return crescimentoBase;
    }
  };

  const crescimento = getCrescimento();

  // Gerar dados de projeção
  const gerarProjecao = () => {
    const dados = [];
    let receita = receitaAtual;
    
    for (let i = 0; i <= meses; i++) {
      const mesNome = i === 0 ? 'Atual' : `M${i}`;
      dados.push({
        mes: mesNome,
        receita: Math.round(receita),
        pessimista: Math.round(receitaAtual * Math.pow(1 + (crescimentoBase * 0.5) / 100, i)),
        base: Math.round(receitaAtual * Math.pow(1 + crescimentoBase / 100, i)),
        otimista: Math.round(receitaAtual * Math.pow(1 + (crescimentoBase * 1.5) / 100, i)),
      });
      receita *= (1 + crescimento / 100);
    }
    
    return dados;
  };

  const projecao = gerarProjecao();
  const receitaFinal = projecao[projecao.length - 1]?.receita || 0;
  const crescimentoTotal = receitaAtual > 0 ? ((receitaFinal - receitaAtual) / receitaAtual) * 100 : 0;

  const formatCurrency = (value: number) => {
    if (value >= 1000000) {
      return `R$ ${(value / 1000000).toFixed(1)}M`;
    }
    if (value >= 1000) {
      return `R$ ${(value / 1000).toFixed(0)}k`;
    }
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  const getCenarioInfo = () => {
    switch (cenario) {
      case 'pessimista':
        return { icon: TrendingDown, color: 'text-destructive', label: 'Pessimista', desc: 'Crescimento conservador (-50%)' };
      case 'otimista':
        return { icon: TrendingUp, color: 'text-emerald-500', label: 'Otimista', desc: 'Crescimento acelerado (+50%)' };
      default:
        return { icon: Minus, color: 'text-primary', label: 'Base', desc: 'Projeção com crescimento esperado' };
    }
  };

  const cenarioInfo = getCenarioInfo();
  const CenarioIcon = cenarioInfo.icon;

  return (
    <AppLayout title="Projeções">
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
            <h2 className="font-display text-2xl font-bold">Projeções</h2>
            <p className="text-muted-foreground">Simule cenários futuros para seu negócio</p>
          </div>
        </motion.div>

        {/* Resultado Principal */}
        <motion.div variants={itemVariants}>
          <Card className="p-6 bg-gradient-to-br from-primary/10 to-chart-2/10 border-none">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <BarChart3 className="w-8 h-8 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Receita em {meses} meses</p>
                  <p className="text-3xl font-display font-bold">
                    {formatCurrency(receitaFinal)}
                  </p>
                </div>
              </div>
              <div className={`flex items-center gap-1 ${cenarioInfo.color}`}>
                <CenarioIcon className="w-5 h-5" />
                <span className="font-bold">+{crescimentoTotal.toFixed(0)}%</span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">{cenarioInfo.desc}</p>
          </Card>
        </motion.div>

        {/* Cenários */}
        <motion.div variants={itemVariants}>
          <Tabs value={cenario} onValueChange={setCenario}>
            <TabsList className="w-full">
              <TabsTrigger value="pessimista" className="flex-1">Pessimista</TabsTrigger>
              <TabsTrigger value="base" className="flex-1">Base</TabsTrigger>
              <TabsTrigger value="otimista" className="flex-1">Otimista</TabsTrigger>
            </TabsList>
          </Tabs>
        </motion.div>

        {/* Gráfico */}
        <motion.div variants={itemVariants}>
          <Card className="p-4">
            <h3 className="font-display font-semibold mb-4">Projeção de Receita</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={projecao}>
                  <defs>
                    <linearGradient id="colorReceita" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="mes" 
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                  />
                  <YAxis 
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickFormatter={(value) => formatCurrency(value)}
                  />
                  <Tooltip 
                    formatter={(value: number) => [formatCurrency(value), 'Receita']}
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="receita"
                    stroke="hsl(var(--primary))"
                    fillOpacity={1}
                    fill="url(#colorReceita)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>

        {/* Comparativo de Cenários */}
        <motion.div variants={itemVariants}>
          <Card className="p-6">
            <h3 className="font-display font-semibold mb-4">Comparativo de Cenários</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2 border-b border-border">
                <div className="flex items-center gap-2">
                  <TrendingDown className="w-4 h-4 text-destructive" />
                  <span className="text-muted-foreground">Pessimista</span>
                </div>
                <span className="font-display font-bold">{formatCurrency(projecao[projecao.length - 1]?.pessimista || 0)}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-border">
                <div className="flex items-center gap-2">
                  <Minus className="w-4 h-4 text-primary" />
                  <span className="text-muted-foreground">Base</span>
                </div>
                <span className="font-display font-bold">{formatCurrency(projecao[projecao.length - 1]?.base || 0)}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                  <span className="text-muted-foreground">Otimista</span>
                </div>
                <span className="font-display font-bold">{formatCurrency(projecao[projecao.length - 1]?.otimista || 0)}</span>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Inputs */}
        <motion.div variants={itemVariants}>
          <Card className="p-6">
            <h3 className="font-display font-semibold mb-4">Parâmetros</h3>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="receita">Receita Atual (R$)</Label>
                <Input
                  id="receita"
                  type="number"
                  value={receitaAtual}
                  onChange={(e) => setReceitaAtual(Number(e.target.value))}
                  className="mt-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="crescimento">Crescimento Mensal (%)</Label>
                  <Input
                    id="crescimento"
                    type="number"
                    value={crescimentoBase}
                    onChange={(e) => setCrescimentoBase(Number(e.target.value))}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="meses">Período (meses)</Label>
                  <Input
                    id="meses"
                    type="number"
                    value={meses}
                    onChange={(e) => setMeses(Number(e.target.value))}
                    className="mt-1"
                    min={1}
                    max={60}
                  />
                </div>
              </div>
            </div>
          </Card>
        </motion.div>
      </motion.div>
    </AppLayout>
  );
}
