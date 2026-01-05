import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  User, 
  Building2, 
  Globe, 
  Lock, 
  HelpCircle, 
  MessageSquare, 
  FileText, 
  Shield,
  ChevronRight,
  LogOut,
  Moon,
  Sun,
  Bell,
  Mail
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { AppLayout } from '@/components/layout/AppLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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

export default function Configuracoes() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [language, setLanguage] = useState('pt-BR');
  
  // Profile form state
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profileEmail, setProfileEmail] = useState(user?.email || '');
  
  // Password recovery state
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [isRecoveryOpen, setIsRecoveryOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleSaveProfile = () => {
    toast.success('Perfil atualizado com sucesso!');
  };

  const handlePasswordRecovery = () => {
    if (!recoveryEmail) {
      toast.error('Digite seu email');
      return;
    }
    toast.success('Email de recuperação enviado!');
    setIsRecoveryOpen(false);
    setRecoveryEmail('');
  };

  const settingsSections = [
    {
      title: 'Conta',
      items: [
        {
          icon: User,
          label: 'Meu Perfil',
          description: 'Nome, email e foto',
          type: 'profile',
        },
        {
          icon: Building2,
          label: 'Dados da Empresa',
          description: 'CNPJ, razão social, setor',
          type: 'company',
        },
        {
          icon: Lock,
          label: 'Segurança',
          description: 'Senha e autenticação',
          type: 'security',
        },
      ],
    },
    {
      title: 'Preferências',
      items: [
        {
          icon: Globe,
          label: 'Idioma',
          description: language === 'pt-BR' ? 'Português (Brasil)' : 'English',
          type: 'language',
        },
        {
          icon: darkMode ? Moon : Sun,
          label: 'Tema',
          description: darkMode ? 'Escuro' : 'Claro',
          type: 'theme',
          toggle: true,
          value: darkMode,
          onChange: setDarkMode,
        },
        {
          icon: Bell,
          label: 'Notificações Push',
          description: notifications ? 'Ativadas' : 'Desativadas',
          type: 'notifications',
          toggle: true,
          value: notifications,
          onChange: setNotifications,
        },
        {
          icon: Mail,
          label: 'Notificações por Email',
          description: emailNotifications ? 'Ativadas' : 'Desativadas',
          type: 'email_notifications',
          toggle: true,
          value: emailNotifications,
          onChange: setEmailNotifications,
        },
      ],
    },
    {
      title: 'Suporte',
      items: [
        {
          icon: HelpCircle,
          label: 'Central de Ajuda',
          description: 'Tutoriais e FAQ',
          type: 'help',
        },
        {
          icon: MessageSquare,
          label: 'Fale Conosco',
          description: 'Chat com suporte',
          type: 'contact',
        },
        {
          icon: FileText,
          label: 'Termos de Uso',
          description: 'Políticas e termos',
          type: 'terms',
        },
        {
          icon: Shield,
          label: 'Privacidade',
          description: 'Como usamos seus dados',
          type: 'privacy',
        },
      ],
    },
  ];

  return (
    <AppLayout title="Configurações">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-6"
      >
        {/* Profile Card */}
        <motion.div variants={itemVariants}>
          <Card variant="primary" className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-primary-foreground/20 flex items-center justify-center">
                <span className="text-2xl font-bold text-primary-foreground">
                  {(user?.name || 'U').charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="flex-1">
                <h2 className="font-display text-xl font-bold text-primary-foreground">
                  {user?.name || 'Usuário'}
                </h2>
                <p className="text-primary-foreground/80">{user?.email || 'email@exemplo.com'}</p>
                {user?.businessProfile && (
                  <span className="inline-block mt-2 text-xs bg-primary-foreground/20 text-primary-foreground px-2 py-1 rounded-lg">
                    Plano {user.businessProfile.plan.charAt(0).toUpperCase() + user.businessProfile.plan.slice(1)}
                  </span>
                )}
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Settings Sections */}
        {settingsSections.map((section) => (
          <motion.div key={section.title} variants={itemVariants}>
            <h3 className="font-display font-semibold text-lg mb-3">{section.title}</h3>
            <Card>
              <CardContent className="p-0">
                <div className="divide-y divide-border">
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    
                    if (item.toggle) {
                      return (
                        <div
                          key={item.type}
                          className="flex items-center justify-between p-4"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
                              <Icon className="w-5 h-5 text-muted-foreground" />
                            </div>
                            <div>
                              <p className="font-medium">{item.label}</p>
                              <p className="text-sm text-muted-foreground">{item.description}</p>
                            </div>
                          </div>
                          <Switch
                            checked={item.value}
                            onCheckedChange={item.onChange}
                          />
                        </div>
                      );
                    }

                    if (item.type === 'profile') {
                      return (
                        <Dialog key={item.type}>
                          <DialogTrigger asChild>
                            <div className="flex items-center justify-between p-4 hover:bg-secondary/30 transition-colors cursor-pointer">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
                                  <Icon className="w-5 h-5 text-muted-foreground" />
                                </div>
                                <div>
                                  <p className="font-medium">{item.label}</p>
                                  <p className="text-sm text-muted-foreground">{item.description}</p>
                                </div>
                              </div>
                              <ChevronRight className="w-5 h-5 text-muted-foreground" />
                            </div>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Meu Perfil</DialogTitle>
                              <DialogDescription>
                                Atualize suas informações pessoais
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                              <div className="space-y-2">
                                <Label htmlFor="name">Nome</Label>
                                <Input
                                  id="name"
                                  value={profileName}
                                  onChange={(e) => setProfileName(e.target.value)}
                                  placeholder="Seu nome"
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                  id="email"
                                  type="email"
                                  value={profileEmail}
                                  onChange={(e) => setProfileEmail(e.target.value)}
                                  placeholder="seu@email.com"
                                />
                              </div>
                              <Button onClick={handleSaveProfile} className="w-full">
                                Salvar Alterações
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      );
                    }

                    if (item.type === 'security') {
                      return (
                        <Dialog key={item.type} open={isRecoveryOpen} onOpenChange={setIsRecoveryOpen}>
                          <DialogTrigger asChild>
                            <div className="flex items-center justify-between p-4 hover:bg-secondary/30 transition-colors cursor-pointer">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
                                  <Icon className="w-5 h-5 text-muted-foreground" />
                                </div>
                                <div>
                                  <p className="font-medium">{item.label}</p>
                                  <p className="text-sm text-muted-foreground">{item.description}</p>
                                </div>
                              </div>
                              <ChevronRight className="w-5 h-5 text-muted-foreground" />
                            </div>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Recuperar Senha</DialogTitle>
                              <DialogDescription>
                                Enviaremos um link para redefinir sua senha
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                              <div className="space-y-2">
                                <Label htmlFor="recovery-email">Email</Label>
                                <Input
                                  id="recovery-email"
                                  type="email"
                                  value={recoveryEmail}
                                  onChange={(e) => setRecoveryEmail(e.target.value)}
                                  placeholder="seu@email.com"
                                />
                              </div>
                              <Button onClick={handlePasswordRecovery} className="w-full">
                                Enviar Link de Recuperação
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      );
                    }

                    if (item.type === 'language') {
                      return (
                        <Dialog key={item.type}>
                          <DialogTrigger asChild>
                            <div className="flex items-center justify-between p-4 hover:bg-secondary/30 transition-colors cursor-pointer">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
                                  <Icon className="w-5 h-5 text-muted-foreground" />
                                </div>
                                <div>
                                  <p className="font-medium">{item.label}</p>
                                  <p className="text-sm text-muted-foreground">{item.description}</p>
                                </div>
                              </div>
                              <ChevronRight className="w-5 h-5 text-muted-foreground" />
                            </div>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Selecionar Idioma</DialogTitle>
                              <DialogDescription>
                                Escolha o idioma da aplicação
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-2 py-4">
                              <Button 
                                variant={language === 'pt-BR' ? 'default' : 'outline'}
                                className="w-full justify-start"
                                onClick={() => {
                                  setLanguage('pt-BR');
                                  toast.success('Idioma alterado para Português');
                                }}
                              >
                                🇧🇷 Português (Brasil)
                              </Button>
                              <Button 
                                variant={language === 'en' ? 'default' : 'outline'}
                                className="w-full justify-start"
                                onClick={() => {
                                  setLanguage('en');
                                  toast.success('Language changed to English');
                                }}
                              >
                                🇺🇸 English
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      );
                    }

                    return (
                      <div
                        key={item.type}
                        className="flex items-center justify-between p-4 hover:bg-secondary/30 transition-colors cursor-pointer"
                        onClick={() => toast.info(`${item.label} em breve!`)}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
                            <Icon className="w-5 h-5 text-muted-foreground" />
                          </div>
                          <div>
                            <p className="font-medium">{item.label}</p>
                            <p className="text-sm text-muted-foreground">{item.description}</p>
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-muted-foreground" />
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}

        {/* Logout Button */}
        <motion.div variants={itemVariants}>
          <Button 
            variant="outline" 
            className="w-full text-destructive border-destructive/30 hover:bg-destructive/10"
            onClick={handleLogout}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sair da Conta
          </Button>
        </motion.div>

        {/* Version Info */}
        <motion.div variants={itemVariants} className="text-center text-sm text-muted-foreground pb-4">
          <p>MetricFlow v1.0.0</p>
          <p className="text-xs mt-1">© 2024 MetricFlow. Todos os direitos reservados.</p>
        </motion.div>
      </motion.div>
    </AppLayout>
  );
}
