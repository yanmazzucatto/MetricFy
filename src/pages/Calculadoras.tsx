import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  Clock, 
  Calculator, 
  PieChart, 
  TrendingUp, 
  Target,
  BarChart3,
  ArrowRight
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { AppLayout } from '@/components/layout/AppLayout';

const calculators = [
  {
    id: 'runway',
    title: 'Runway',
    description: 'Quanto tempo seu caixa vai durar',
    icon: Clock,
    color: 'text-chart-3',
    bgColor: 'bg-chart-3/10',
    path: '/calculadoras/runway',
  },
  {
    id: 'ltv-cac',
    title: 'LTV / CAC',
    description: 'Unit economics do negócio',
    icon: Calculator,
    color: 'text-chart-2',
    bgColor: 'bg-chart-2/10',
    path: '/calculadoras/ltv-cac',
  },
  {
    id: 'valuation',
    title: 'Valuation',
    description: 'Estimativa de valor da empresa',
    icon: TrendingUp,
    color: 'text-chart-1',
    bgColor: 'bg-chart-1/10',
    path: '/calculadoras/valuation',
  },
  {
    id: 'breakeven',
    title: 'Break-even',
    description: 'Ponto de equilíbrio do negócio',
    icon: Target,
    color: 'text-chart-4',
    bgColor: 'bg-chart-4/10',
    path: '/calculadoras/breakeven',
  },
  {
    id: 'margens',
    title: 'Margens',
    description: 'Análise de margens de lucro',
    icon: PieChart,
    color: 'text-chart-5',
    bgColor: 'bg-chart-5/10',
    path: '/financeiro/margens',
  },
  {
    id: 'projecao',
    title: 'Projeções',
    description: 'Simulação de cenários futuros',
    icon: BarChart3,
    color: 'text-primary',
    bgColor: 'bg-primary/10',
    path: '/calculadoras/projecao',
  },
];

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

export default function Calculadoras() {
  return (
    <AppLayout title="Calculadoras">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-6"
      >
        <motion.div variants={itemVariants}>
          <h2 className="font-display text-2xl font-bold mb-2">Ferramentas de Análise</h2>
          <p className="text-muted-foreground">Calcule métricas importantes para tomar decisões estratégicas</p>
        </motion.div>

        <motion.div 
          variants={containerVariants}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {calculators.map((calc) => {
            const Icon = calc.icon;
            return (
              <motion.div key={calc.id} variants={itemVariants}>
                <Link to={calc.path}>
                  <Card variant="interactive" className="p-6 h-full">
                    <div className="flex items-start justify-between">
                      <div className={`w-12 h-12 rounded-xl ${calc.bgColor} flex items-center justify-center mb-4`}>
                        <Icon className={`w-6 h-6 ${calc.color}`} />
                      </div>
                      <ArrowRight className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <h3 className="font-display font-semibold text-lg mb-1">{calc.title}</h3>
                    <p className="text-sm text-muted-foreground">{calc.description}</p>
                  </Card>
                </Link>
              </motion.div>
            );
          })}
        </motion.div>
      </motion.div>
    </AppLayout>
  );
}
