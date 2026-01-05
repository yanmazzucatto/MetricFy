import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, Users as UsersIcon, UserPlus, TrendingUp, TrendingDown, AlertCircle, Plus, Edit2, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AppLayout } from '@/components/layout/AppLayout';
import { useBusinessData } from '@/contexts/BusinessDataContext';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from 'sonner';

type Segment = 'all' | 'active' | 'at_risk' | 'inactive';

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

const getHealthColor = (score: number) => {
  if (score >= 70) return 'text-chart-1';
  if (score >= 40) return 'text-chart-3';
  return 'text-destructive';
};

const getHealthBg = (score: number) => {
  if (score >= 70) return 'bg-chart-1/10';
  if (score >= 40) return 'bg-chart-3/10';
  return 'bg-destructive/10';
};

export default function Clientes() {
  const { clients, clientList, updateClients, addClient, updateClient, deleteClient } = useBusinessData();
  const [selectedSegment, setSelectedSegment] = useState<Segment>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [selectedClient, setSelectedClient] = useState<string | null>(null);
  
  // Form states
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientSegment, setClientSegment] = useState<'active' | 'at_risk' | 'inactive'>('active');
  const [clientHealthScore, setClientHealthScore] = useState('');
  const [clientLtv, setClientLtv] = useState('');
  
  // Stats form
  const [editTotal, setEditTotal] = useState('');
  const [editNew, setEditNew] = useState('');
  const [editChurn, setEditChurn] = useState('');
  const [editNps, setEditNps] = useState('');

  const filteredClients = clientList.filter(client => {
    const matchesSegment = selectedSegment === 'all' || client.segment === selectedSegment;
    const matchesSearch = client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.email.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSegment && matchesSearch;
  });

  const segments: { key: Segment; label: string; count: number }[] = [
    { key: 'all', label: 'Todos', count: clientList.length },
    { key: 'active', label: 'Ativos', count: clientList.filter(c => c.segment === 'active').length },
    { key: 'at_risk', label: 'Em risco', count: clientList.filter(c => c.segment === 'at_risk').length },
    { key: 'inactive', label: 'Inativos', count: clientList.filter(c => c.segment === 'inactive').length },
  ];

  const handleAddClient = () => {
    if (!clientName || !clientEmail) {
      toast.error('Preencha nome e email');
      return;
    }
    
    addClient({
      name: clientName,
      email: clientEmail,
      segment: clientSegment,
      healthScore: parseInt(clientHealthScore) || 50,
      ltv: parseFloat(clientLtv) || 0,
      lastInteraction: 'Agora',
    });
    
    toast.success('Cliente adicionado!');
    resetForm();
    setShowAddModal(false);
  };

  const handleEditClient = () => {
    if (!selectedClient || !clientName || !clientEmail) {
      toast.error('Preencha nome e email');
      return;
    }
    
    updateClient(selectedClient, {
      name: clientName,
      email: clientEmail,
      segment: clientSegment,
      healthScore: parseInt(clientHealthScore) || 50,
      ltv: parseFloat(clientLtv) || 0,
    });
    
    toast.success('Cliente atualizado!');
    resetForm();
    setShowEditModal(false);
  };

  const handleDeleteClient = (id: string) => {
    deleteClient(id);
    toast.success('Cliente removido!');
  };

  const openEditModal = (client: typeof clientList[0]) => {
    setSelectedClient(client.id);
    setClientName(client.name);
    setClientEmail(client.email);
    setClientSegment(client.segment);
    setClientHealthScore(client.healthScore.toString());
    setClientLtv(client.ltv.toString());
    setShowEditModal(true);
  };

  const openStatsModal = () => {
    setEditTotal(clients.totalClients.toString());
    setEditNew(clients.newClients.toString());
    setEditChurn(clients.churnRate.toString());
    setEditNps(clients.nps.toString());
    setShowStatsModal(true);
  };

  const handleSaveStats = () => {
    updateClients({
      totalClients: parseInt(editTotal) || 0,
      newClients: parseInt(editNew) || 0,
      churnRate: parseFloat(editChurn) || 0,
      nps: parseInt(editNps) || 0,
    });
    toast.success('Estatísticas atualizadas!');
    setShowStatsModal(false);
  };

  const resetForm = () => {
    setClientName('');
    setClientEmail('');
    setClientSegment('active');
    setClientHealthScore('');
    setClientLtv('');
    setSelectedClient(null);
  };

  return (
    <AppLayout title="Clientes">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-6"
      >
        {/* Stats */}
        <motion.div variants={itemVariants} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card variant="metric" className="p-5 cursor-pointer" onClick={openStatsModal}>
            <div className="flex items-center gap-2 mb-2">
              <UsersIcon className="w-5 h-5 text-primary" />
              <span className="text-sm text-muted-foreground">Total</span>
            </div>
            <p className="font-display text-3xl font-bold">{clients.totalClients}</p>
          </Card>

          <Card variant="metric" className="p-5 cursor-pointer" onClick={openStatsModal}>
            <div className="flex items-center gap-2 mb-2">
              <UserPlus className="w-5 h-5 text-chart-1" />
              <span className="text-sm text-muted-foreground">Novos (mês)</span>
            </div>
            <p className="font-display text-3xl font-bold text-chart-1">+{clients.newClients}</p>
          </Card>

          <Card variant="metric" className="p-5 cursor-pointer" onClick={openStatsModal}>
            <div className="flex items-center gap-2 mb-2">
              <TrendingDown className="w-5 h-5 text-destructive" />
              <span className="text-sm text-muted-foreground">Churn</span>
            </div>
            <p className="font-display text-3xl font-bold text-destructive">{clients.churnRate}%</p>
          </Card>

          <Card variant="metric" className="p-5 cursor-pointer" onClick={openStatsModal}>
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-chart-2" />
              <span className="text-sm text-muted-foreground">NPS</span>
            </div>
            <p className="font-display text-3xl font-bold text-chart-2">{clients.nps}</p>
          </Card>
        </motion.div>

        {/* Add Client Button */}
        <motion.div variants={itemVariants}>
          <Button onClick={() => setShowAddModal(true)} className="w-full">
            <Plus className="w-4 h-4 mr-2" /> Adicionar Cliente
          </Button>
        </motion.div>

        {/* Segments */}
        <motion.div variants={itemVariants} className="flex flex-wrap gap-2">
          {segments.map((seg) => (
            <Button
              key={seg.key}
              variant={selectedSegment === seg.key ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedSegment(seg.key)}
            >
              {seg.label}
              <span className="ml-2 bg-background/20 px-2 py-0.5 rounded-full text-xs">
                {seg.count}
              </span>
            </Button>
          ))}
        </motion.div>

        {/* Search */}
        <motion.div variants={itemVariants} className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Buscar cliente..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button variant="outline" size="icon">
            <Filter className="w-4 h-4" />
          </Button>
        </motion.div>

        {/* Client List */}
        <motion.div variants={itemVariants}>
          <Card>
            <CardContent className="p-0">
              {filteredClients.length > 0 ? (
                <div className="divide-y divide-border">
                  {filteredClients.map((client) => (
                    <div
                      key={client.id}
                      className="flex items-center justify-between p-4 hover:bg-secondary/30 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-xl ${getHealthBg(client.healthScore)} flex items-center justify-center`}>
                          <span className={`font-display font-bold ${getHealthColor(client.healthScore)}`}>
                            {client.healthScore}
                          </span>
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-semibold">{client.name}</p>
                            {client.segment === 'at_risk' && (
                              <AlertCircle className="w-4 h-4 text-chart-3" />
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">{client.email}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <div className="hidden md:flex items-center gap-8">
                          <div className="text-right">
                            <p className="text-xs text-muted-foreground">LTV</p>
                            <p className="font-semibold">R$ {(client.ltv / 1000).toFixed(1)}k</p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-muted-foreground">Última interação</p>
                            <p className="font-medium">{client.lastInteraction}</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="ghost" size="icon" onClick={() => openEditModal(client)}>
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteClient(client.id)} className="text-destructive">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <UsersIcon className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Nenhum cliente encontrado</p>
                  <p className="text-sm">Adicione seu primeiro cliente acima</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      {/* Add Client Modal */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adicionar Cliente</DialogTitle>
            <DialogDescription>
              Cadastre um novo cliente na sua base
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Nome</Label>
              <Input
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Nome do cliente"
              />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                type="email"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                placeholder="email@cliente.com"
              />
            </div>
            <div className="space-y-2">
              <Label>Segmento</Label>
              <Select value={clientSegment} onValueChange={(v: 'active' | 'at_risk' | 'inactive') => setClientSegment(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Ativo</SelectItem>
                  <SelectItem value="at_risk">Em risco</SelectItem>
                  <SelectItem value="inactive">Inativo</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Health Score (0-100)</Label>
                <Input
                  type="number"
                  value={clientHealthScore}
                  onChange={(e) => setClientHealthScore(e.target.value)}
                  placeholder="50"
                />
              </div>
              <div className="space-y-2">
                <Label>LTV (R$)</Label>
                <Input
                  type="number"
                  value={clientLtv}
                  onChange={(e) => setClientLtv(e.target.value)}
                  placeholder="0"
                />
              </div>
            </div>
            <Button onClick={handleAddClient} className="w-full">
              Adicionar Cliente
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Client Modal */}
      <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Cliente</DialogTitle>
            <DialogDescription>
              Atualize as informações do cliente
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Nome</Label>
              <Input
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Nome do cliente"
              />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                type="email"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                placeholder="email@cliente.com"
              />
            </div>
            <div className="space-y-2">
              <Label>Segmento</Label>
              <Select value={clientSegment} onValueChange={(v: 'active' | 'at_risk' | 'inactive') => setClientSegment(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Ativo</SelectItem>
                  <SelectItem value="at_risk">Em risco</SelectItem>
                  <SelectItem value="inactive">Inativo</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Health Score (0-100)</Label>
                <Input
                  type="number"
                  value={clientHealthScore}
                  onChange={(e) => setClientHealthScore(e.target.value)}
                  placeholder="50"
                />
              </div>
              <div className="space-y-2">
                <Label>LTV (R$)</Label>
                <Input
                  type="number"
                  value={clientLtv}
                  onChange={(e) => setClientLtv(e.target.value)}
                  placeholder="0"
                />
              </div>
            </div>
            <Button onClick={handleEditClient} className="w-full">
              Salvar Alterações
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Stats Modal */}
      <Dialog open={showStatsModal} onOpenChange={setShowStatsModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Estatísticas</DialogTitle>
            <DialogDescription>
              Atualize as métricas gerais de clientes
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Total de Clientes</Label>
                <Input
                  type="number"
                  value={editTotal}
                  onChange={(e) => setEditTotal(e.target.value)}
                  placeholder="0"
                />
              </div>
              <div className="space-y-2">
                <Label>Novos (mês)</Label>
                <Input
                  type="number"
                  value={editNew}
                  onChange={(e) => setEditNew(e.target.value)}
                  placeholder="0"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Churn (%)</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={editChurn}
                  onChange={(e) => setEditChurn(e.target.value)}
                  placeholder="0"
                />
              </div>
              <div className="space-y-2">
                <Label>NPS</Label>
                <Input
                  type="number"
                  value={editNps}
                  onChange={(e) => setEditNps(e.target.value)}
                  placeholder="0"
                />
              </div>
            </div>
            <Button onClick={handleSaveStats} className="w-full">
              Salvar Estatísticas
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
