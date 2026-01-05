import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Calculator, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';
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

export default function LtvCacCalculator() {
  const [arpu, setArpu] = useState(150);
  const [margemBruta, setMargemBruta] = useState(70);
  const [churnMensal, setChurnMensal] = useState(5);
  const [gastosMkt, setGastosMkt] = useState(5000);
  const [gastosVendas, setGastosVendas] = useState(3000);
  const [novosClientes, setNovosClientes] = useState(20);

  // Cálculos
  const tempoVidaMeses = churnMensal > 0 ? 1 / (churnMensal / 100) : 0;
  const ltv = arpu * (margemBruta / 100) * tempoVidaMeses;
  const cac = novosClientes > 0 ? (gastosMkt + gastosVendas) / novosClientes : 0;
  const ratio = cac > 0 ? ltv / cac : 0;
  const paybackMeses = arpu * (margemBruta / 100) > 0 ? cac / (arpu * (margemBruta / 100)) : 0;

  const getStatus = () => {
    if (ratio >= 3) return { label: 'Excelente', color: 'text-emerald-500', bg: 'bg-emerald-500/10', icon: CheckCircle };
    if (ratio >= 2) return { label: 'Saudável', color: 'text-chart-3', bg: 'bg-chart-3/10', icon: TrendingUp };
    if (ratio >= 1) return { label: 'Atenção', color: 'text-amber-500', bg: 'bg-amber-500/10', icon: AlertTriangle };
    return { label: 'Crítico', color: 'text-destructive', bg: 'bg-destructive/10', icon: AlertTriangle };
  };

  const status = getStatus();
  const StatusIcon = status.icon;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  return (
    <AppLayout title="LTV / CAC">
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
            <h2 className="font-display text-2xl font-bold">Unit Economics</h2>
            <p className="text-muted-foreground">Entenda a viabilidade do seu modelo de negócio</p>
          </div>
        </motion.div>

        {/* Resultado Principal */}
        <motion.div variants={itemVariants}>
          <Card className={`p-6 ${status.bg} border-none`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <StatusIcon className={`w-8 h-8 ${status.color}`} />
                <div>
                  <p className="text-sm text-muted-foreground">Ratio LTV:CAC</p>
                  <p className={`text-3xl font-display font-bold ${status.color}`}>
                    {ratio.toFixed(1)}:1
                  </p>
                </div>
              </div>
              <div className={`px-4 py-2 rounded-full ${status.bg}`}>
                <span className={`font-semibold ${status.color}`}>{status.label}</span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              {ratio >= 3 && 'Seu modelo de aquisição é muito eficiente. Considere investir mais em crescimento.'}
              {ratio >= 2 && ratio < 3 && 'Modelo saudável. Você recupera o investimento de aquisição em tempo razoável.'}
              {ratio >= 1 && ratio < 2 && 'Atenção! Sua margem de segurança é baixa. Otimize CAC ou aumente retenção.'}
              {ratio < 1 && 'Crítico! Você gasta mais para adquirir clientes do que eles geram de receita.'}
            </p>
          </Card>
        </motion.div>

        {/* Métricas Calculadas */}
        <motion.div variants={itemVariants} className="grid grid-cols-2 gap-4">
          <Card className="p-4">
            <p className="text-xs text-muted-foreground mb-1">LTV</p>
            <p className="text-xl font-display font-bold text-chart-2">{formatCurrency(ltv)}</p>
            <p className="text-xs text-muted-foreground mt-1">Valor do cliente</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted-foreground mb-1">CAC</p>
            <p className="text-xl font-display font-bold text-chart-1">{formatCurrency(cac)}</p>
            <p className="text-xs text-muted-foreground mt-1">Custo de aquisição</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Payback</p>
            <p className="text-xl font-display font-bold">{paybackMeses.toFixed(1)} meses</p>
            <p className="text-xs text-muted-foreground mt-1">Tempo de retorno</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Tempo de vida</p>
            <p className="text-xl font-display font-bold">{tempoVidaMeses.toFixed(1)} meses</p>
            <p className="text-xs text-muted-foreground mt-1">Média do cliente</p>
          </Card>
        </motion.div>

        {/* Inputs */}
        <motion.div variants={itemVariants}>
          <Card className="p-6">
            <h3 className="font-display font-semibold mb-4 flex items-center gap-2">
              <Calculator className="w-5 h-5 text-primary" />
              Parâmetros
            </h3>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="arpu">ARPU Mensal (R$)</Label>
                  <Input
                    id="arpu"
                    type="number"
                    value={arpu}
                    onChange={(e) => setArpu(Number(e.target.value))}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="margem">Margem Bruta (%)</Label>
                  <Input
                    id="margem"
                    type="number"
                    value={margemBruta}
                    onChange={(e) => setMargemBruta(Number(e.target.value))}
                    className="mt-1"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="churn">Churn Mensal (%)</Label>
                <Input
                  id="churn"
                  type="number"
                  value={churnMensal}
                  onChange={(e) => setChurnMensal(Number(e.target.value))}
                  className="mt-1"
                />
                <div className="mt-2">
                  <Progress value={Math.min(churnMensal * 10, 100)} className="h-2" />
                </div>
              </div>

              <div className="pt-4 border-t border-border">
                <p className="text-sm font-medium text-muted-foreground mb-3">Gastos de Aquisição</p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="mkt">Marketing (R$)</Label>
                    <Input
                      id="mkt"
                      type="number"
                      value={gastosMkt}
                      onChange={(e) => setGastosMkt(Number(e.target.value))}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="vendas">Vendas (R$)</Label>
                    <Input
                      id="vendas"
                      type="number"
                      value={gastosVendas}
                      onChange={(e) => setGastosVendas(Number(e.target.value))}
                      className="mt-1"
                    />
                  </div>
                </div>
              </div>

              <div>
                <Label htmlFor="novos">Novos Clientes no Período</Label>
                <Input
                  id="novos"
                  type="number"
                  value={novosClientes}
                  onChange={(e) => setNovosClientes(Number(e.target.value))}
                  className="mt-1"
                />
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Diagnóstico */}
        <motion.div variants={itemVariants}>
          <Card className="p-6">
            <h3 className="font-display font-semibold mb-4">Diagnóstico</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${ratio >= 3 ? 'bg-emerald-500' : 'bg-muted'}`} />
                <span className={ratio >= 3 ? 'text-foreground' : 'text-muted-foreground'}>
                  Ratio ≥ 3:1 - Modelo altamente escalável
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${paybackMeses <= 12 ? 'bg-emerald-500' : 'bg-muted'}`} />
                <span className={paybackMeses <= 12 ? 'text-foreground' : 'text-muted-foreground'}>
                  Payback ≤ 12 meses
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${churnMensal <= 5 ? 'bg-emerald-500' : 'bg-muted'}`} />
                <span className={churnMensal <= 5 ? 'text-foreground' : 'text-muted-foreground'}>
                  Churn ≤ 5% mensal
                </span>
              </div>
            </div>
          </Card>
        </motion.div>
      </motion.div>
    </AppLayout>
  );
}
