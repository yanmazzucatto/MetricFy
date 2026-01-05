import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  TrendingDown,
  ArrowRight,
  PiggyBank,
  Receipt,
  LineChart,
  Clock,
  Plus,
  Edit2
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
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export default function Financeiro() {
  const { financial, transactions, updateFinancial, addTransaction } = useBusinessData();
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [showMarginsModal, setShowMarginsModal] = useState(false);
  const [transactionType, setTransactionType] = useState<'income' | 'expense'>('income');
  
  // Transaction form
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  
  // Margins form
  const [editBruta, setEditBruta] = useState('');
  const [editContribuicao, setEditContribuicao] = useState('');
  const [editEbitda, setEditEbitda] = useState('');
  const [editLiquida, setEditLiquida] = useState('');

  const runway = financial.burnRate > 0 ? Math.floor(financial.cashBalance / financial.burnRate) : 0;

  const openTransactionModal = (type: 'income' | 'expense') => {
    setTransactionType(type);
    setShowTransactionModal(true);
  };

  const handleAddTransaction = () => {
    const value = parseFloat(amount);
    if (!value || !description) {
      toast.error('Preencha todos os campos');
      return;
    }
    
    addTransaction({
      type: transactionType,
      description,
      amount: transactionType === 'expense' ? -value : value,
      category: category || (transactionType === 'income' ? 'Receita' : 'Despesa'),
      date: new Date().toLocaleDateString('pt-BR'),
    });
    
    toast.success(transactionType === 'income' ? 'Receita adicionada!' : 'Despesa adicionada!');
    setAmount('');
    setDescription('');
    setCategory('');
    setShowTransactionModal(false);
  };

  const openMarginsModal = () => {
    setEditBruta(financial.margins.bruta.toString());
    setEditContribuicao(financial.margins.contribuicao.toString());
    setEditEbitda(financial.margins.ebitda.toString());
    setEditLiquida(financial.margins.liquida.toString());
    setShowMarginsModal(true);
  };

  const handleSaveMargins = () => {
    updateFinancial({
      margins: {
        bruta: parseFloat(editBruta) || 0,
        contribuicao: parseFloat(editContribuicao) || 0,
        ebitda: parseFloat(editEbitda) || 0,
        liquida: parseFloat(editLiquida) || 0,
      }
    });
    toast.success('Margens atualizadas!');
    setShowMarginsModal(false);
  };

  const recentTransactions = transactions.slice(0, 5);

  return (
    <AppLayout title="Financeiro">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-6"
      >
        {/* Summary Cards */}
        <motion.div variants={itemVariants} className="grid grid-cols-3 gap-4">
          <Card variant="metric" className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-chart-1" />
              <span className="text-sm text-muted-foreground">Receita</span>
            </div>
            <p className="font-display text-3xl font-bold text-chart-1">
              R$ {financial.revenue >= 1000 ? `${(financial.revenue / 1000).toFixed(0)}k` : financial.revenue.toLocaleString('pt-BR')}
            </p>
          </Card>

          <Card variant="metric" className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <TrendingDown className="w-5 h-5 text-destructive" />
              <span className="text-sm text-muted-foreground">Despesa</span>
            </div>
            <p className="font-display text-3xl font-bold text-destructive">
              R$ {financial.expenses >= 1000 ? `${(financial.expenses / 1000).toFixed(0)}k` : financial.expenses.toLocaleString('pt-BR')}
            </p>
          </Card>

          <Card variant="metric" className="p-6">
            <div className="flex items-center gap-2 mb-2">
              <PiggyBank className="w-5 h-5 text-primary" />
              <span className="text-sm text-muted-foreground">Lucro</span>
            </div>
            <p className="font-display text-3xl font-bold">
              R$ {financial.profit >= 1000 ? `${(financial.profit / 1000).toFixed(0)}k` : financial.profit.toLocaleString('pt-BR')}
            </p>
          </Card>
        </motion.div>

        {/* Margins */}
        <motion.div variants={itemVariants}>
          <Card variant="interactive" className="p-6 cursor-pointer" onClick={openMarginsModal}>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <LineChart className="w-5 h-5 text-primary" />
                <h3 className="font-display font-semibold">Margens de Lucro</h3>
              </div>
              <Edit2 className="w-5 h-5 text-muted-foreground" />
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {Object.entries(financial.margins).map(([key, value]) => (
                <div key={key}>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">
                    {key === 'bruta' ? 'Margem Bruta' : 
                     key === 'contribuicao' ? 'Contribuição' :
                     key === 'ebitda' ? 'EBITDA' : 'Líquida'}
                  </p>
                  <div className="space-y-2">
                    <p className="font-display text-2xl font-bold">{value}%</p>
                    <Progress 
                      value={value} 
                      size="sm" 
                      variant={value >= 50 ? 'success' : value >= 30 ? 'warning' : 'danger'} 
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>

        {/* Runway */}
        <motion.div variants={itemVariants}>
          <Link to="/calculadoras/runway">
            <Card variant="interactive" className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-chart-3" />
                  <h3 className="font-display font-semibold">Runway</h3>
                </div>
                <span className={`text-xs font-medium px-2 py-1 rounded-lg ${
                  runway >= 12 ? 'bg-chart-1/10 text-chart-1' : 
                  runway >= 6 ? 'bg-chart-3/10 text-chart-3' : 
                  'bg-destructive/10 text-destructive'
                }`}>
                  {runway >= 12 ? 'Saudável' : runway >= 6 ? 'Atenção' : 'Crítico'}
                </span>
              </div>
              
              <div className="flex items-end justify-between">
                <div>
                  <p className="font-display text-4xl font-bold">{runway}</p>
                  <p className="text-sm text-muted-foreground">meses de operação</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Caixa atual</p>
                  <p className="font-semibold">R$ {financial.cashBalance >= 1000 ? `${(financial.cashBalance / 1000).toFixed(0)}k` : financial.cashBalance.toLocaleString('pt-BR')}</p>
                  <p className="text-sm text-muted-foreground mt-2">Burn mensal</p>
                  <p className="font-semibold text-destructive">R$ {financial.burnRate >= 1000 ? `${(financial.burnRate / 1000).toFixed(0)}k` : financial.burnRate.toLocaleString('pt-BR')}</p>
                </div>
              </div>
            </Card>
          </Link>
        </motion.div>

        {/* Quick Add Buttons */}
        <motion.div variants={itemVariants} className="flex gap-3">
          <Button onClick={() => openTransactionModal('income')} className="flex-1">
            <Plus className="w-4 h-4 mr-2" /> Adicionar Receita
          </Button>
          <Button variant="outline" onClick={() => openTransactionModal('expense')} className="flex-1">
            <Plus className="w-4 h-4 mr-2" /> Adicionar Despesa
          </Button>
        </motion.div>

        {/* Recent Transactions */}
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Receipt className="w-5 h-5" />
                Transações Recentes
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recentTransactions.length > 0 ? (
                <div className="space-y-2">
                  {recentTransactions.map((tx) => (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between p-3 rounded-xl hover:bg-secondary/50 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                          tx.type === 'income' ? 'bg-chart-1/10' : 'bg-destructive/10'
                        }`}>
                          {tx.type === 'income' ? (
                            <TrendingUp className="w-5 h-5 text-chart-1" />
                          ) : (
                            <TrendingDown className="w-5 h-5 text-destructive" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-sm">{tx.description}</p>
                          <p className="text-xs text-muted-foreground">{tx.category} · {tx.date}</p>
                        </div>
                      </div>
                      <p className={`font-semibold ${tx.amount > 0 ? 'text-chart-1' : 'text-destructive'}`}>
                        {tx.amount > 0 ? '+' : ''}R$ {Math.abs(tx.amount).toLocaleString('pt-BR')}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>Nenhuma transação registrada</p>
                  <p className="text-sm">Adicione receitas e despesas acima</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      {/* Transaction Modal */}
      <Dialog open={showTransactionModal} onOpenChange={setShowTransactionModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {transactionType === 'income' ? 'Adicionar Receita' : 'Adicionar Despesa'}
            </DialogTitle>
            <DialogDescription>
              Registre uma nova {transactionType === 'income' ? 'entrada' : 'saída'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Valor (R$)</Label>
              <Input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0,00"
              />
            </div>
            <div className="space-y-2">
              <Label>Descrição</Label>
              <Input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ex: Pagamento cliente X"
              />
            </div>
            <div className="space-y-2">
              <Label>Categoria</Label>
              <Input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Ex: Vendas, Marketing, etc"
              />
            </div>
            <Button onClick={handleAddTransaction} className="w-full">
              Adicionar {transactionType === 'income' ? 'Receita' : 'Despesa'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Margins Modal */}
      <Dialog open={showMarginsModal} onOpenChange={setShowMarginsModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Margens</DialogTitle>
            <DialogDescription>
              Atualize as margens de lucro da sua empresa
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Margem Bruta (%)</Label>
                <Input
                  type="number"
                  value={editBruta}
                  onChange={(e) => setEditBruta(e.target.value)}
                  placeholder="0"
                />
              </div>
              <div className="space-y-2">
                <Label>Contribuição (%)</Label>
                <Input
                  type="number"
                  value={editContribuicao}
                  onChange={(e) => setEditContribuicao(e.target.value)}
                  placeholder="0"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>EBITDA (%)</Label>
                <Input
                  type="number"
                  value={editEbitda}
                  onChange={(e) => setEditEbitda(e.target.value)}
                  placeholder="0"
                />
              </div>
              <div className="space-y-2">
                <Label>Líquida (%)</Label>
                <Input
                  type="number"
                  value={editLiquida}
                  onChange={(e) => setEditLiquida(e.target.value)}
                  placeholder="0"
                />
              </div>
            </div>
            <Button onClick={handleSaveMargins} className="w-full">
              Salvar Margens
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
