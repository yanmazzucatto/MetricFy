import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Wallet, 
  Target, 
  Clock,
  AlertTriangle,
  ArrowRight,
  Zap,
  Plus,
  X
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AppLayout } from '@/components/layout/AppLayout';
import { Link } from 'react-router-dom';
import { useBusinessData } from '@/contexts/BusinessDataContext';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from 'sonner';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export default function Dashboard() {
  const { financial, clients, goal, transactions, updateFinancial, updateGoal, addTransaction } = useBusinessData();
  const [showQuickAction, setShowQuickAction] = useState(false);
  const [actionType, setActionType] = useState<'income' | 'expense' | 'goal' | 'financial'>('income');
  
  // Form states
  const [transactionAmount, setTransactionAmount] = useState('');
  const [transactionDescription, setTransactionDescription] = useState('');
  const [transactionCategory, setTransactionCategory] = useState('');
  
  // Financial edit states
  const [editMrr, setEditMrr] = useState('');
  const [editMrrGrowth, setEditMrrGrowth] = useState('');
  const [editRevenue, setEditRevenue] = useState('');
  const [editExpenses, setEditExpenses] = useState('');
  const [editCash, setEditCash] = useState('');
  const [editBurn, setEditBurn] = useState('');
  
  // Goal edit states
  const [editGoalTarget, setEditGoalTarget] = useState('');
  const [editGoalCurrent, setEditGoalCurrent] = useState('');

  const runway = financial.burnRate > 0 ? Math.floor(financial.cashBalance / financial.burnRate) : 0;
  
  const alerts = [];
  if (clients.churnRate > 3) {
    alerts.push({ id: 1, type: 'warning', message: `Churn de ${clients.churnRate}% está alto`, link: '/clientes' });
  }
  if (runway > 0 && runway < 6) {
    alerts.push({ id: 2, type: 'warning', message: `Runway de apenas ${runway} meses`, link: '/calculadoras/runway' });
  }

  const openQuickAction = (type: 'income' | 'expense' | 'goal' | 'financial') => {
    setActionType(type);
    if (type === 'financial') {
      setEditMrr(financial.mrr.toString());
      setEditMrrGrowth(financial.mrrGrowth.toString());
      setEditRevenue(financial.revenue.toString());
      setEditExpenses(financial.expenses.toString());
      setEditCash(financial.cashBalance.toString());
      setEditBurn(financial.burnRate.toString());
    } else if (type === 'goal') {
      setEditGoalTarget(goal.target.toString());
      setEditGoalCurrent(goal.current.toString());
    }
    setShowQuickAction(true);
  };

  const handleAddTransaction = () => {
    const amount = parseFloat(transactionAmount);
    if (!amount || !transactionDescription) {
      toast.error('Preencha todos os campos');
      return;
    }
    
    addTransaction({
      type: actionType as 'income' | 'expense',
      description: transactionDescription,
      amount: actionType === 'expense' ? -amount : amount,
      category: transactionCategory || (actionType === 'income' ? 'Receita' : 'Despesa'),
      date: new Date().toLocaleDateString('pt-BR'),
    });
    
    toast.success(actionType === 'income' ? 'Receita adicionada!' : 'Despesa adicionada!');
    setTransactionAmount('');
    setTransactionDescription('');
    setTransactionCategory('');
    setShowQuickAction(false);
  };

  const handleSaveFinancial = () => {
    updateFinancial({
      mrr: parseFloat(editMrr) || 0,
      mrrGrowth: parseFloat(editMrrGrowth) || 0,
      revenue: parseFloat(editRevenue) || 0,
      expenses: parseFloat(editExpenses) || 0,
      cashBalance: parseFloat(editCash) || 0,
      burnRate: parseFloat(editBurn) || 0,
    });
    toast.success('Dados financeiros atualizados!');
    setShowQuickAction(false);
  };

  const handleSaveGoal = () => {
    updateGoal({
      target: parseFloat(editGoalTarget) || 0,
      current: parseFloat(editGoalCurrent) || 0,
    });
    toast.success('Meta atualizada!');
    setShowQuickAction(false);
  };

  const recentActivity = transactions.slice(0, 3);

  return (
    <AppLayout title="Dashboard" showSearch>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-6"
      >
        {/* Welcome & North Star */}
        <motion.div variants={itemVariants}>
          <Card variant="primary" className="p-8 cursor-pointer" onClick={() => openQuickAction('financial')}>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div>
                <p className="text-primary-foreground/80 mb-1">Receita Mensal Recorrente</p>
                <div className="flex items-baseline gap-3">
                  <h2 className="font-display text-4xl md:text-5xl font-bold">
                    R$ {financial.mrr.toLocaleString('pt-BR')}
                  </h2>
                  {financial.mrrGrowth !== 0 && (
                    <span className="flex items-center gap-1 text-primary-foreground/90 bg-primary-foreground/20 px-2 py-1 rounded-lg text-sm font-medium">
                      {financial.mrrGrowth > 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                      {financial.mrrGrowth > 0 ? '+' : ''}{financial.mrrGrowth}%
                    </span>
                  )}
                </div>
                <p className="text-primary-foreground/60 text-sm mt-2">Clique para editar dados financeiros</p>
              </div>
              <div className="flex gap-3">
                <Button variant="glass" className="bg-primary-foreground/10 hover:bg-primary-foreground/20 text-primary-foreground border-primary-foreground/20">
                  Ver detalhes
                </Button>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Alerts */}
        {alerts.length > 0 && (
          <motion.div variants={itemVariants} className="space-y-2">
            {alerts.map((alert) => (
              <Link key={alert.id} to={alert.link}>
                <Card variant="interactive" className="p-4 border-l-4 border-l-chart-3">
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="w-5 h-5 text-chart-3 flex-shrink-0" />
                    <p className="flex-1 text-sm">{alert.message}</p>
                    <ArrowRight className="w-4 h-4 text-muted-foreground" />
                  </div>
                </Card>
              </Link>
            ))}
          </motion.div>
        )}

        {/* Quick Stats Grid */}
        <motion.div variants={itemVariants} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Link to="/financeiro">
            <Card variant="metric" className="p-5 h-full hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-chart-1/10 flex items-center justify-center">
                  <Wallet className="w-5 h-5 text-chart-1" />
                </div>
                {financial.profitMargin > 0 && (
                  <span className="flex items-center gap-1 text-chart-1 text-xs font-medium">
                    <TrendingUp className="w-3 h-3" />
                    {financial.profitMargin.toFixed(0)}%
                  </span>
                )}
              </div>
              <p className="text-sm text-muted-foreground mb-1">Lucro</p>
              <p className="font-display text-2xl font-bold">
                R$ {financial.profit >= 1000 ? `${(financial.profit / 1000).toFixed(0)}k` : financial.profit.toLocaleString('pt-BR')}
              </p>
            </Card>
          </Link>

          <Link to="/clientes">
            <Card variant="metric" className="p-5 h-full hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-chart-2/10 flex items-center justify-center">
                  <Users className="w-5 h-5 text-chart-2" />
                </div>
                {clients.newClients > 0 && (
                  <span className="text-chart-1 text-xs font-medium">
                    +{clients.newClients} novos
                  </span>
                )}
              </div>
              <p className="text-sm text-muted-foreground mb-1">Clientes</p>
              <p className="font-display text-2xl font-bold">{clients.totalClients}</p>
            </Card>
          </Link>

          <div onClick={() => openQuickAction('goal')} className="cursor-pointer">
            <Card variant="metric" className="p-5 h-full hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-chart-4/10 flex items-center justify-center">
                  <Target className="w-5 h-5 text-chart-4" />
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-1">Meta do Mês</p>
              <div className="space-y-2">
                <p className="font-display text-2xl font-bold">{goal.progress.toFixed(0)}%</p>
                <Progress value={goal.progress} size="sm" variant={goal.progress >= 100 ? 'success' : goal.progress >= 50 ? 'warning' : 'danger'} />
              </div>
            </Card>
          </div>

          <Link to="/calculadoras/runway">
            <Card variant="metric" className="p-5 h-full hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-chart-3/10 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-chart-3" />
                </div>
                <span className={`text-xs font-medium px-2 py-0.5 rounded ${
                  runway >= 12 ? 'bg-chart-1/10 text-chart-1' : 
                  runway >= 6 ? 'bg-chart-3/10 text-chart-3' : 
                  'bg-destructive/10 text-destructive'
                }`}>
                  {runway >= 12 ? 'Saudável' : runway >= 6 ? 'Atenção' : 'Crítico'}
                </span>
              </div>
              <p className="text-sm text-muted-foreground mb-1">Runway</p>
              <p className="font-display text-2xl font-bold">{runway} meses</p>
            </Card>
          </Link>
        </motion.div>

        {/* Two Column Layout */}
        <motion.div variants={itemVariants} className="grid lg:grid-cols-2 gap-6">
          {/* Financial Summary */}
          <Card variant="default" className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Wallet className="w-5 h-5 text-primary" />
                Resumo Financeiro
              </CardTitle>
              <Link to="/financeiro">
                <Button variant="ghost" size="sm">
                  Ver tudo <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl bg-chart-1/5">
                  <div>
                    <p className="text-sm text-muted-foreground">Receitas</p>
                    <p className="font-display text-xl font-bold text-chart-1">
                      R$ {financial.revenue.toLocaleString('pt-BR')}
                    </p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-chart-1/50" />
                </div>
                
                <div className="flex items-center justify-between p-4 rounded-xl bg-destructive/5">
                  <div>
                    <p className="text-sm text-muted-foreground">Despesas</p>
                    <p className="font-display text-xl font-bold text-destructive">
                      R$ {financial.expenses.toLocaleString('pt-BR')}
                    </p>
                  </div>
                  <TrendingDown className="w-8 h-8 text-destructive/50" />
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl bg-secondary">
                  <div>
                    <p className="text-sm text-muted-foreground">Margem de Lucro</p>
                    <p className="font-display text-xl font-bold">
                      {financial.profitMargin.toFixed(1)}%
                    </p>
                  </div>
                  <Zap className="w-8 h-8 text-chart-3/50" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card variant="default">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Atividade Recente</CardTitle>
              <Link to="/financeiro">
                <Button variant="ghost" size="sm">
                  Ver tudo <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {recentActivity.length > 0 ? (
                <div className="space-y-3">
                  {recentActivity.map((activity) => (
                    <div
                      key={activity.id}
                      className="flex items-center justify-between p-3 rounded-xl hover:bg-secondary/50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${activity.type === 'income' ? 'bg-chart-1' : 'bg-destructive'}`} />
                        <div>
                          <p className="text-sm font-medium">{activity.description}</p>
                          <p className="text-xs text-muted-foreground">{activity.date}</p>
                        </div>
                      </div>
                      <p className={`font-medium ${activity.amount > 0 ? 'text-chart-1' : 'text-destructive'}`}>
                        {activity.amount > 0 ? '+' : ''}R$ {Math.abs(activity.amount).toLocaleString('pt-BR')}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>Nenhuma transação ainda</p>
                  <p className="text-sm">Use as ações rápidas para adicionar</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Quick Actions */}
        <motion.div variants={itemVariants}>
          <Card variant="glass" className="p-6">
            <h3 className="font-display font-semibold mb-4">Ações Rápidas</h3>
            <div className="flex flex-wrap gap-3">
              <Button variant="outline" size="sm" onClick={() => openQuickAction('income')}>
                <Plus className="w-4 h-4 mr-1" /> Receita
              </Button>
              <Button variant="outline" size="sm" onClick={() => openQuickAction('expense')}>
                <Plus className="w-4 h-4 mr-1" /> Despesa
              </Button>
              <Button variant="outline" size="sm" onClick={() => openQuickAction('goal')}>
                <Plus className="w-4 h-4 mr-1" /> Meta
              </Button>
              <Button variant="outline" size="sm" onClick={() => openQuickAction('financial')}>
                <Plus className="w-4 h-4 mr-1" /> Dados Financeiros
              </Button>
            </div>
          </Card>
        </motion.div>
      </motion.div>

      {/* Quick Action Dialog */}
      <Dialog open={showQuickAction} onOpenChange={setShowQuickAction}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {actionType === 'income' && 'Adicionar Receita'}
              {actionType === 'expense' && 'Adicionar Despesa'}
              {actionType === 'goal' && 'Configurar Meta'}
              {actionType === 'financial' && 'Editar Dados Financeiros'}
            </DialogTitle>
            <DialogDescription>
              {actionType === 'income' && 'Registre uma nova entrada de receita'}
              {actionType === 'expense' && 'Registre uma nova despesa'}
              {actionType === 'goal' && 'Defina sua meta mensal'}
              {actionType === 'financial' && 'Atualize os dados da sua empresa'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            {(actionType === 'income' || actionType === 'expense') && (
              <>
                <div className="space-y-2">
                  <Label>Valor (R$)</Label>
                  <Input
                    type="number"
                    value={transactionAmount}
                    onChange={(e) => setTransactionAmount(e.target.value)}
                    placeholder="0,00"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Descrição</Label>
                  <Input
                    value={transactionDescription}
                    onChange={(e) => setTransactionDescription(e.target.value)}
                    placeholder="Ex: Pagamento cliente X"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Categoria</Label>
                  <Input
                    value={transactionCategory}
                    onChange={(e) => setTransactionCategory(e.target.value)}
                    placeholder="Ex: Vendas, Marketing, etc"
                  />
                </div>
                <Button onClick={handleAddTransaction} className="w-full">
                  Adicionar {actionType === 'income' ? 'Receita' : 'Despesa'}
                </Button>
              </>
            )}
            
            {actionType === 'goal' && (
              <>
                <div className="space-y-2">
                  <Label>Meta (R$)</Label>
                  <Input
                    type="number"
                    value={editGoalTarget}
                    onChange={(e) => setEditGoalTarget(e.target.value)}
                    placeholder="100000"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Valor Atual (R$)</Label>
                  <Input
                    type="number"
                    value={editGoalCurrent}
                    onChange={(e) => setEditGoalCurrent(e.target.value)}
                    placeholder="0"
                  />
                </div>
                <Button onClick={handleSaveGoal} className="w-full">
                  Salvar Meta
                </Button>
              </>
            )}
            
            {actionType === 'financial' && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>MRR (R$)</Label>
                    <Input
                      type="number"
                      value={editMrr}
                      onChange={(e) => setEditMrr(e.target.value)}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Crescimento MRR (%)</Label>
                    <Input
                      type="number"
                      value={editMrrGrowth}
                      onChange={(e) => setEditMrrGrowth(e.target.value)}
                      placeholder="0"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Receita Mensal (R$)</Label>
                    <Input
                      type="number"
                      value={editRevenue}
                      onChange={(e) => setEditRevenue(e.target.value)}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Despesas Mensais (R$)</Label>
                    <Input
                      type="number"
                      value={editExpenses}
                      onChange={(e) => setEditExpenses(e.target.value)}
                      placeholder="0"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Caixa Atual (R$)</Label>
                    <Input
                      type="number"
                      value={editCash}
                      onChange={(e) => setEditCash(e.target.value)}
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Burn Mensal (R$)</Label>
                    <Input
                      type="number"
                      value={editBurn}
                      onChange={(e) => setEditBurn(e.target.value)}
                      placeholder="0"
                    />
                  </div>
                </div>
                <Button onClick={handleSaveFinancial} className="w-full">
                  Salvar Dados
                </Button>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
