import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AppLayout } from '@/components/layout/AppLayout';

export default function RunwayCalculator() {
  const [cashBalance, setCashBalance] = useState(630000);
  const [burnRate, setBurnRate] = useState(45000);

  const runway = burnRate > 0 ? Math.floor(cashBalance / burnRate) : 0;
  
  const getStatus = () => {
    if (runway >= 18) return { label: 'Excelente', color: 'text-chart-1', bg: 'bg-chart-1/10', icon: CheckCircle };
    if (runway >= 12) return { label: 'Saudável', color: 'text-chart-1', bg: 'bg-chart-1/10', icon: CheckCircle };
    if (runway >= 6) return { label: 'Atenção', color: 'text-chart-3', bg: 'bg-chart-3/10', icon: AlertTriangle };
    return { label: 'Crítico', color: 'text-destructive', bg: 'bg-destructive/10', icon: AlertTriangle };
  };

  const status = getStatus();
  const StatusIcon = status.icon;

  const scenarios = [
    { name: 'Pessimista', burnMultiplier: 1.3, runway: Math.floor(cashBalance / (burnRate * 1.3)) },
    { name: 'Base', burnMultiplier: 1, runway },
    { name: 'Otimista', burnMultiplier: 0.7, runway: Math.floor(cashBalance / (burnRate * 0.7)) },
  ];

  return (
    <AppLayout title="Runway">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        {/* Back Button */}
        <Link to="/calculadoras">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </Button>
        </Link>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Inputs */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-chart-3" />
                Calcular Runway
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Caixa Atual (R$)</Label>
                <Input
                  type="number"
                  value={cashBalance}
                  onChange={(e) => setCashBalance(Number(e.target.value))}
                  inputSize="lg"
                />
                <p className="text-xs text-muted-foreground">
                  Total disponível em caixa hoje
                </p>
              </div>

              <div className="space-y-2">
                <Label>Burn Mensal (R$)</Label>
                <Input
                  type="number"
                  value={burnRate}
                  onChange={(e) => setBurnRate(Number(e.target.value))}
                  inputSize="lg"
                />
                <p className="text-xs text-muted-foreground">
                  Quanto você gasta por mês (despesas - receitas)
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Result */}
          <Card variant="gradient">
            <CardContent className="p-8">
              <div className="text-center mb-6">
                <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${status.bg} ${status.color} mb-4`}>
                  <StatusIcon className="w-4 h-4" />
                  <span className="font-medium">{status.label}</span>
                </div>
                
                <p className="font-display text-6xl font-bold mb-2">{runway}</p>
                <p className="text-muted-foreground text-lg">meses de operação</p>
              </div>

              <div className="bg-secondary/50 rounded-xl p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Caixa atual</span>
                  <span className="font-semibold">R$ {cashBalance.toLocaleString('pt-BR')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Burn mensal</span>
                  <span className="font-semibold text-destructive">R$ {burnRate.toLocaleString('pt-BR')}</span>
                </div>
                <div className="flex justify-between text-sm border-t border-border pt-2">
                  <span className="text-muted-foreground">Data estimada de fim</span>
                  <span className="font-semibold">
                    {new Date(Date.now() + runway * 30 * 24 * 60 * 60 * 1000).toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' })}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Scenarios */}
        <Card>
          <CardHeader>
            <CardTitle>Análise de Cenários</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              {scenarios.map((scenario) => (
                <div
                  key={scenario.name}
                  className={`p-4 rounded-xl border ${
                    scenario.name === 'Base' 
                      ? 'border-primary bg-primary/5' 
                      : 'border-border'
                  }`}
                >
                  <p className="text-sm text-muted-foreground mb-1">{scenario.name}</p>
                  <p className="font-display text-3xl font-bold">{scenario.runway}</p>
                  <p className="text-sm text-muted-foreground">meses</p>
                  <p className="text-xs text-muted-foreground mt-2">
                    Burn: R$ {Math.round(burnRate * scenario.burnMultiplier).toLocaleString('pt-BR')}/mês
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recommendation */}
        <Card variant="glass">
          <CardContent className="p-6">
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Info className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Recomendação</h3>
                <p className="text-sm text-muted-foreground">
                  {runway >= 12 
                    ? 'Seu runway está saudável. Considere investir em crescimento ou formar uma reserva ainda maior para momentos de incerteza.'
                    : runway >= 6
                    ? 'Atenção! Seu runway está abaixo do ideal. Considere reduzir custos ou buscar novas fontes de receita nos próximos meses.'
                    : 'Situação crítica! Tome ações imediatas para estender seu runway: corte de custos, aceleração de vendas ou captação de recursos.'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </AppLayout>
  );
}
