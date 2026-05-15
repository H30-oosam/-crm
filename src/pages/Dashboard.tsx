import { cn } from '@/lib/utils';
import { motion } from 'motion/react';
import { 
  Users, 
  Briefcase, 
  CheckCircle2, 
  Clock, 
  TrendingUp, 
  AlertCircle,
  ArrowUpRight,
  Plus
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area 
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { useFirestoreCollection } from '@/src/hooks/useFirestore';
import { useAuth } from '@/src/context/AuthContext';
import { where } from 'firebase/firestore';
import { Project, Task, User } from '@/src/types';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { seedProfessionalData } from '@/src/services/seedData';
import { toast } from 'sonner';
import { Sparkles, Loader2 } from 'lucide-react';

const data = [
  { name: 'Jan', value: 400 },
  { name: 'Feb', value: 300 },
  { name: 'Mar', value: 600 },
  { name: 'Apr', value: 800 },
  { name: 'May', value: 500 },
  { name: 'Jun', value: 900 },
];

export function Dashboard({ isRTL }: { isRTL: boolean }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isSeeding, setIsSeeding] = useState(false);
  
  const { data: projects } = useFirestoreCollection<Project>('projects');
  const { data: employees } = useFirestoreCollection<User>('users');

  const handleSeed = async () => {
    setIsSeeding(true);
    const success = await seedProfessionalData();
    if (success) {
      toast.success(isRTL ? 'تم إضافة البيانات الاحترافية بنجاح' : 'Professional data seeded successfully');
    } else {
      toast.error(isRTL ? 'فشل إضافة البيانات' : 'Failed to seed data');
    }
    setIsSeeding(false);
  };
  
  const doneFilter = useMemo(() => [where('status', '==', 'done')], []);
  const { data: completedTasks } = useFirestoreCollection<Task>('tasks', doneFilter);
  
  const activeProjectsCount = projects.filter(p => p.status === 'active').length;

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (isRTL) {
      if (hour < 12) return 'صباح الخير';
      if (hour < 18) return 'مساء الخير';
      return 'تمنياتنا بليلة سعيدة';
    }
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  }, [isRTL]);

  const stats = [
    { 
      title: isRTL ? 'إجمالي الموظفين' : 'Total Employees', 
      value: employees.length.toString(), 
      icon: Users, 
      color: 'text-blue-600', 
      bg: 'bg-blue-50',
      trend: '+12%'
    },
    { 
      title: isRTL ? 'المشاريع النشطة' : 'Active Projects', 
      value: activeProjectsCount.toString(), 
      icon: Briefcase, 
      color: 'text-emerald-600', 
      bg: 'bg-emerald-50',
      trend: '+2'
    },
    { 
      title: isRTL ? 'المهام المكتملة' : 'Tasks Completed', 
      value: completedTasks.length.toLocaleString(), 
      icon: CheckCircle2, 
      color: 'text-orange-600', 
      bg: 'bg-orange-50',
      trend: '94%'
    },
    { 
      title: isRTL ? 'ساعات العمل' : 'Work Hours', 
      value: '2.4k', 
      icon: Clock, 
      color: 'text-purple-600', 
      bg: 'bg-purple-50',
      trend: '+18% '
    },
  ];

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="space-y-8">
      {projects.length === 0 && !isSeeding && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden glass p-6 rounded-3xl border border-blue-500/30 bg-blue-500/5 group"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 blur-3xl -mr-32 -mt-32 rounded-full" />
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4 text-center md:text-left">
              <div className="p-3 bg-blue-500/20 rounded-2xl border border-blue-500/20">
                <Sparkles className="w-8 h-8 text-blue-400 animate-pulse" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white mb-1">
                  {isRTL ? 'ابدأ مع بيانات احترافية' : 'Start with Professional Data'}
                </h3>
                <p className="text-sm text-white/50 max-w-md">
                  {isRTL ? 'هل تريد إضافة مشاريع ومهام وعملاء حقيقيين لتجربة النظام بشكل أفضل؟' : 'Would you like to add realistic projects, tasks, and leads to experience the system at its best?'}
                </p>
              </div>
            </div>
            <Button 
              onClick={handleSeed}
              disabled={isSeeding}
              className="bg-blue-600 hover:bg-blue-500 text-white rounded-2xl px-8 h-12 shadow-lg shadow-blue-500/20 border-0 font-bold"
            >
              {isSeeding ? <Loader2 className="w-5 h-5 animate-spin" /> : (isRTL ? 'إضافة البيانات الآن' : 'Seed Data Now')}
            </Button>
          </div>
        </motion.div>
      )}

      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
          {greeting}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-white/40 uppercase text-[10px] font-black tracking-[0.2em]">
          {isRTL ? 'إليك آخر مستجدات أعمالك اليوم' : "Here's what's happening with your business today"}
        </p>
      </div>

      <motion.div 
        variants={container} 
        initial="hidden" 
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {stats.map((stat, idx) => (
          <motion.div key={idx} variants={item}>
            <div className="stat-card p-5 group cursor-default">
              <div className="flex items-center justify-between mb-4">
                <div className={cn("p-2.5 rounded-xl bg-white/5 border border-white/10 group-hover:bg-white/10 transition-colors")}>
                  <stat.icon className={cn("w-5 h-5", stat.color.replace('600', '400').replace('text-blue', 'text-blue').replace('text-emerald', 'text-emerald').replace('text-orange', 'text-orange').replace('text-purple', 'text-purple'))} />
                </div>
                <Badge variant="outline" className="bg-white/5 text-white/70 border-white/10 font-bold text-[10px] uppercase tracking-tighter">
                  {stat.trend}
                </Badge>
              </div>
              <div>
                <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">{stat.title}</p>
                <div className="flex items-baseline gap-2">
                  <h3 className="text-2xl font-bold text-white tracking-tight">{stat.value}</h3>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 glass rounded-3xl p-6 h-[400px] flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                🚀 {isRTL ? 'نظرة عامة على الإنجاز' : 'Implementation Overview'}
              </h2>
              <p className="text-[10px] text-white/40 mt-1 uppercase tracking-wider">{isRTL ? 'أداء المشاريع خلال الـ 6 أشهر الماضية' : 'Project performance over last 6 months'}</p>
            </div>
            <Button variant="ghost" size="sm" className="gap-2 glass-hover rounded-xl text-blue-400 text-xs">
              <TrendingUp className="w-4 h-4" />
              {isRTL ? 'التفاصيل' : 'Details'}
            </Button>
          </div>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', backdropFilter: 'blur(10px)' }}
                  itemStyle={{ color: '#60a5fa' }}
                />
                <Area type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass rounded-3xl p-6 flex flex-col">
          <div className="mb-6">
            <h2 className="text-sm font-bold text-white">{isRTL ? 'المشاريع الجارية' : 'Current Projects'}</h2>
            <p className="text-[10px] text-white/40 mt-1 uppercase tracking-wider">{isRTL ? 'متابعة حية لنسب الإنجاز' : 'Live progress tracking'}</p>
          </div>
          <div className="space-y-5 flex-1">
            {projects.slice(0, 4).map((project, i) => (
              <div key={project.id} className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white/80">{project.name}</span>
                  <span className="text-white/40 text-[10px]">{project.completionRate}%</span>
                </div>
                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div 
                    className={cn("h-full transition-all duration-500", 
                      project.completionRate > 70 ? 'bg-emerald-500' : 
                      project.completionRate > 40 ? 'bg-blue-500' : 'bg-orange-500'
                    )} 
                    style={{ width: `${project.completionRate}%` }} 
                  />
                </div>
              </div>
            ))}
            
            {projects.length === 0 && (
              <div className="flex flex-col items-center justify-center p-8 text-center glass rounded-2xl border-white/5 bg-white/5">
                <p className="text-xs text-white/30 font-bold uppercase tracking-widest leading-relaxed">
                  {isRTL ? 'لا توجد مشاريع نشطة حالياً' : 'No active projects currently'}
                </p>
              </div>
            )}
            
            <div className="mt-auto pt-6 border-t border-white/5 flex items-center gap-3 group cursor-pointer hover:bg-white/5 p-2 rounded-xl transition-colors">
              <div className="p-2 bg-red-500/10 rounded-lg border border-red-500/20">
                <AlertCircle className="w-4 h-4 text-red-400" />
              </div>
              <div className="flex-1">
                <p className="text-[11px] font-bold text-white/90">{isRTL ? 'موعد تسليم قريب' : 'Impending Deadline'}</p>
                <p className="text-[10px] text-white/40">{isRTL ? 'مشروع واجهة المستخدم ينتهي غداً' : 'UI Template Project ends tomorrow'}</p>
              </div>
              <ArrowUpRight className="w-3 h-3 text-white/20" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass rounded-3xl p-6 border border-white/10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-sm font-bold text-white">{isRTL ? 'آخر المهام' : 'Recent Tasks'}</h2>
            <Button variant="ghost" size="sm" className="text-blue-400 text-[10px] font-black uppercase tracking-widest">{isRTL ? 'عرض الكل' : 'View All'}</Button>
          </div>
          <div className="space-y-3">
             {completedTasks.slice(0, 3).map((task) => (
               <div key={task.id} className="flex items-center gap-4 p-3 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors">
                 <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center border border-emerald-500/20">
                   <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                 </div>
                 <div className="flex-1">
                   <p className="text-xs font-bold text-white tracking-tight">{task.title}</p>
                   <p className="text-[10px] text-white/30 font-bold uppercase tracking-wider">{projects.find(p => p.id === task.projectId)?.name || 'Project'}</p>
                 </div>
               </div>
             ))}
             {completedTasks.length === 0 && (
               <p className="text-center py-6 text-[10px] text-white/20 font-black uppercase tracking-widest">{isRTL ? 'لا توجد مهام مكتملة مؤخراً' : 'No recently completed tasks'}</p>
             )}
          </div>
        </div>

        <div className="glass rounded-3xl p-6 border border-white/10 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-3xl -mr-16 -mt-16 rounded-full group-hover:bg-blue-500/20 transition-all" />
          <h2 className="text-sm font-bold text-white mb-6 relative z-10">{isRTL ? 'إجراءات سريعة' : 'Quick Actions'}</h2>
          <div className="grid grid-cols-2 gap-3 relative z-10">
            <Button 
              onClick={() => navigate('/tasks')}
              className="h-16 flex-col gap-1 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-white group/btn transition-all active:scale-95"
            >
              <Plus className="w-4 h-4 text-blue-400 group-hover/btn:scale-110 transition-transform" />
              <span className="text-[10px] uppercase font-black tracking-widest">{isRTL ? 'مهمة جديدة' : 'New Task'}</span>
            </Button>
            <Button 
              onClick={() => navigate('/crm')}
              className="h-16 flex-col gap-1 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-white group/btn transition-all active:scale-95"
            >
              <Plus className="w-4 h-4 text-emerald-400 group-hover/btn:scale-110 transition-transform" />
              <span className="text-[10px] uppercase font-black tracking-widest">{isRTL ? 'عميل جديد' : 'New Lead'}</span>
            </Button>
            <Button 
              onClick={() => navigate('/projects')}
              className="h-16 flex-col gap-1 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-white group/btn transition-all active:scale-95"
            >
              <Briefcase className="w-4 h-4 text-purple-400 group-hover/btn:scale-110 transition-transform" />
              <span className="text-[10px] uppercase font-black tracking-widest">{isRTL ? 'مشروع جديد' : 'New Project'}</span>
            </Button>
            <Button 
              onClick={() => navigate('/employees')}
              className="h-16 flex-col gap-1 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-white group/btn transition-all active:scale-95"
            >
              <Users className="w-4 h-4 text-orange-400 group-hover/btn:scale-110 transition-transform" />
              <span className="text-[10px] uppercase font-black tracking-widest">{isRTL ? 'إضافة موظف' : 'New Employee'}</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}


