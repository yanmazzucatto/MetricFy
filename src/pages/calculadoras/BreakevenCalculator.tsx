import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Target, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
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

export default function BreakevenCalculator() {
  const [custosFixos, setCustosFixos] = useState(15000);
  const [precoMedio, setPrecoMedio] = useState(100);
  const [custoVariavel, setCustoVariavel] = useState(40);
  const [receitaAtual, setReceitaAtual] = useState(12000);

  // Cálculos
  const margemContribuicao = precoMedio - custoVariavel;
  const margemContribuicaoPercentual = precoMedio > 0 ? (margemContribuicao / precoMedio) * 100 : 0;
  const breakEvenUnidades = margemContribuicao > 0 ? Math.ceil(custosFixos / margemContribuicao) : 0;
  const breakEvenReais = margemContribuicaoPercentual > 0 ? custosFixos / (margemContribuicaoPercentual / 100) : 0;
  
  const progressoBreakeven = breakEvenReais > 0 ? Math.min((receitaAtual / breakEvenReais) * 100, 100) : 0;
  const faltaParaBreakeven = Math.max(breakEvenReais - receitaAtual, 0);
  const atingiuBreakeven = receitaAtual >= breakEvenReais;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  return (
    <AppLayout title="Break-even">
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
            <h2 className="font-display text-2xl font-bold">Break-even</h2>
            <p className="text-muted-foreground">Ponto de equilíbrio do seu negócio</p>
          </div>
        </motion.div>

        {/* Resultado Principal */}
        <motion.div variants={itemVariants}>
          <Card className={`p-6 ${atingiuBreakeven ? 'bg-emerald-500/10' : 'bg-chart-4/10'} border-none`}>
            <div className="flex items-center gap-3 mb-4">
              <Target className={`w-8 h-8 ${atingiuBreakeven ? 'text-emerald-500' : 'text-chart-4'}`} />
              <div>
                <p className="text-sm text-muted-foreground">Ponto de Equilíbrio</p>
                <p className="text-3xl font-display font-bold">
                  {formatCurrency(breakEvenReais)}
                </p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              ou {breakEvenUnidades} unidades vendidas
            </p>
          </Card>
        </motion.div>

        {/* Progresso */}
        <motion.div variants={itemVariants}>
          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Progresso para o Break-even</span>
              <span className="font-display font-bold">{progressoBreakeven.toFixed(0)}%</span>
            </div>
            <Progress value={progressoBreakeven} className="h-3 mb-4" />
            
            {atingiuBreakeven ? (
              <div className="flex items-center gap-2 text-emerald-500">
                <TrendingUp className="w-5 h-5" />
                <span className="font-medium">Parabéns! Você atingiu o break-even</span>
              </div>
            ) : (
              <div className="bg-secondary/50 rounded-lg p-4">
                <p className="text-sm text-muted-foreground mb-1">Falta para empatar este mês:</p>
                <p className="text-xl font-display font-bold text-chart-4">
                  {formatCurrency(faltaParaBreakeven)}
                </p>
              </div>
            )}
          </Card>
        </motion.div>

        {/* Métricas */}
        <motion.div variants={itemVariants} className="grid grid-cols-2 gap-4">
          <Card className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Margem de Contribuição</p>
            <p className="text-xl font-display font-bold">{formatCurrency(margemContribuicao)}</p>
            <p className="text-xs text-muted-foreground mt-1">por unidade</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted-foreground mb-1">MC (%)</p>
            <p className="text-xl font-display font-bold">{margemContribuicaoPercentual.toFixed(0)}%</p>
            <p className="text-xs text-muted-foreground mt-1">do preço de venda</p>
          </Card>
        </motion.div>

        {/* Inputs */}
        <motion.div variants={itemVariants}>
          <Card className="p-6">
            <h3 className="font-display font-semibold mb-4">Parâmetros</h3>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="fixos">Custos Fixos Mensais (R$)</Label>
                <Input
                  id="fixos"
                  type="number"
                  value={custosFixos}
                  onChange={(e) => setCustosFixos(Number(e.target.value))}
                  className="mt-1"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Aluguel, salários, assinaturas, etc.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="preco">Preço Médio (R$)</Label>
                  <Input
                    id="preco"
                    type="number"
                    value={precoMedio}
                    onChange={(e) => setPrecoMedio(Number(e.target.value))}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="variavel">Custo Variável (R$)</Label>
                  <Input
                    id="variavel"
                    type="number"
                    value={custoVariavel}
                    onChange={(e) => setCustoVariavel(Number(e.target.value))}
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-border">
                <Label htmlFor="atual">Receita Atual do Mês (R$)</Label>
                <Input
                  id="atual"
                  type="number"
                  value={receitaAtual}
                  onChange={(e) => setReceitaAtual(Number(e.target.value))}
                  className="mt-1"
                />
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Explicação */}
        <motion.div variants={itemVariants}>
          <Card className="p-6">
            <h3 className="font-display font-semibold mb-3">Como funciona</h3>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>
                <strong className="text-foreground">Break-even</strong> é o ponto onde suas receitas cobrem 
                todos os custos, sem lucro nem prejuízo.
              </p>
              <p>
                <strong className="text-foreground">Margem de Contribuição</strong> = Preço - Custo Variável. 
                É o quanto cada venda contribui para pagar os custos fixos.
              </p>
              <p>
                <strong className="text-foreground">Fórmula:</strong> Break-even = Custos Fixos ÷ Margem de Contribuição
              </p>
            </div>
          </Card>
        </motion.div>
      </motion.div>
    </AppLayout>
  );
}
