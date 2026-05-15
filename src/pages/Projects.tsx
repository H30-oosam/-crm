import { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  Calendar as CalendarIcon,
  Users as UsersIcon,
  Circle,
  Loader2,
  CheckSquare,
  ListTodo,
  Briefcase
} from 'lucide-react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useFirestoreCollection } from '@/src/hooks/useFirestore';
import { Project, Task } from '@/src/types';
import { dbService } from '@/src/services/db';
import { toast } from 'sonner';
import { useAuth } from '@/src/context/AuthContext';

export function ProjectsPage({ isRTL }: { isRTL: boolean }) {
  const { user } = useAuth();
  const { data: projects, loading } = useFirestoreCollection<Project>('projects');
  const { data: tasks } = useFirestoreCollection<Task>('tasks');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newProject, setNewProject] = useState({
    name: '',
    description: '',
    status: 'planning' as const,
    managerId: 'system',
    completionRate: 0,
    startDate: new Date().toISOString(),
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    departmentIds: []
  });

  const filteredProjects = projects.filter(p => 
    (p.name?.toLowerCase() || '').includes(searchQuery.toLowerCase()) || 
    (p.description?.toLowerCase() || '').includes(searchQuery.toLowerCase())
  );

  const handleDeleteProject = async (id: string) => {
    if (confirm(isRTL ? 'هل أنت متأكد من حذف هذا المشروع؟' : 'Are you sure you want to delete this project?')) {
      try {
        await dbService.delete('projects', id);
        toast.success(isRTL ? 'تم حذف المشروع' : 'Project deleted');
      } catch (e) {
        toast.error(isRTL ? 'فشل الحذف' : 'Failed to delete');
      }
    }
  };

  const handleAddProject = async () => {
    if (!newProject.name) {
      toast.error(isRTL ? 'يرجى إدخال اسم المشروع' : 'Please enter project name');
      return;
    }
    
    setIsSubmitting(true);
    try {
      await dbService.add('projects', {
        ...newProject,
        managerId: user?.id || 'system'
      });
      toast.success(isRTL ? 'تم إضافة المشروع' : 'Project added');
      setIsDialogOpen(false);
      setNewProject({
        name: '',
        description: '',
        status: 'planning',
        managerId: 'system',
        completionRate: 0,
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        departmentIds: []
      });
    } catch (e) {
      toast.error(isRTL ? 'فشل الإضافة' : 'Failed to add');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'active': return <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/20 px-3 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">{isRTL ? 'نشط' : 'Active'}</Badge>;
      case 'planning': return <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/20 px-3 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">{isRTL ? 'تخطيط' : 'Planning'}</Badge>;
      default: return <Badge variant="secondary" className="bg-white/10 text-white/70 border-0">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="h-[60vh] w-full flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">{isRTL ? 'المشاريع' : 'Projects'}</h1>
          <p className="text-white/40 mt-1 uppercase text-xs tracking-widest font-bold">{isRTL ? 'إدارة ومتابعة كافة مشاريع الشركة' : 'Manage and track all company projects'}</p>
        </div>
        <Button 
          onClick={() => setIsDialogOpen(true)}
          className="gap-2 h-11 px-6 bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-lg shadow-blue-500/20 border-0"
        >
          <Plus className="w-5 h-5" />
          {isRTL ? 'مشروع جديد' : 'New Project'}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="glass p-4 rounded-2xl border border-white/5 space-y-2">
          <p className="text-[10px] uppercase font-black tracking-widest text-white/30">{isRTL ? 'إجمالي المشاريع' : 'Total Projects'}</p>
          <p className="text-2xl font-bold text-white">{projects.length}</p>
        </div>
        <div className="glass p-4 rounded-2xl border border-white/5 space-y-2">
          <p className="text-[10px] uppercase font-black tracking-widest text-emerald-400/50">{isRTL ? 'مشاريع نشطة' : 'Active'}</p>
          <p className="text-2xl font-bold text-emerald-400">{projects.filter(p => p.status === 'active').length}</p>
        </div>
        <div className="glass p-4 rounded-2xl border border-white/5 space-y-2">
          <p className="text-[10px] uppercase font-black tracking-widest text-blue-400/50">{isRTL ? 'قيد التخطيط' : 'Planning'}</p>
          <p className="text-2xl font-bold text-blue-400">{projects.filter(p => p.status === 'planning').length}</p>
        </div>
        <div className="glass p-4 rounded-2xl border border-white/5 space-y-2">
          <p className="text-[10px] uppercase font-black tracking-widest text-purple-400/50">{isRTL ? 'المهام الكلية' : 'Total Tasks'}</p>
          <p className="text-2xl font-bold text-purple-400">{tasks.length}</p>
        </div>
        <div className="glass p-4 rounded-2xl border border-white/5 space-y-2">
          <p className="text-[10px] uppercase font-black tracking-widest text-orange-400/50">{isRTL ? 'متوسط الإنجاز' : 'Avg Progress'}</p>
          <p className="text-2xl font-bold text-orange-400">
            {projects.length > 0 ? Math.round(projects.reduce((acc, p) => acc + (p.completionRate || 0), 0) / projects.length) : 0}%
          </p>
        </div>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass border-white/10 text-white max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">{isRTL ? 'إضافة مشروع جديد' : 'Add New Project'}</DialogTitle>
            <DialogDescription className="text-white/40">
              {isRTL ? 'أدخل تفاصيل المشروع الجديد' : 'Enter details for the new project'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-black tracking-widest text-white/30">{isRTL ? 'اسم المشروع' : 'Project Name'}</Label>
              <Input 
                value={newProject.name}
                onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                className="bg-white/5 border-white/10 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-black tracking-widest text-white/30">{isRTL ? 'وصف المشروع' : 'Description'}</Label>
              <Input 
                value={newProject.description}
                onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                className="bg-white/5 border-white/10 rounded-xl"
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="ghost" onClick={() => setIsDialogOpen(false)} className="rounded-xl glass hover:bg-white/10 text-white border-0">
              {isRTL ? 'إلغاء' : 'Cancel'}
            </Button>
            <Button 
                onClick={handleAddProject}
                disabled={isSubmitting}
                className="bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-lg border-0 min-w-[120px]"
            >
               {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : (isRTL ? 'إنشاء' : 'Create')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          <Input 
            placeholder={isRTL ? 'ابحث عن مشروع...' : 'Search projects...'} 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-11 glass border-0 text-white placeholder:text-white/20 rounded-xl"
          />
        </div>
        <Button variant="ghost" className="gap-2 h-11 glass glass-hover text-white/70 border-0 rounded-xl">
          <Filter className="w-4 h-4" />
          {isRTL ? 'تصفية' : 'Filter'}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredProjects.map((project) => {
          const projectTasks = tasks.filter(t => t.projectId === project.id);
          const totalTasks = projectTasks.length;
          const completedTasks = projectTasks.filter(t => t.status === 'done').length;

          return (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ y: -5 }}
              transition={{ duration: 0.2 }}
            >
              <div className="glass rounded-3xl p-6 h-full flex flex-col hover:bg-white/[0.08] transition-all duration-300 border border-white/10 group shadow-xl">
                <div className="flex flex-row items-start justify-between mb-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {getStatusBadge(project.status)}
                      <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 shadow-[0_0_10px_rgba(59,130,246,0.1)]">
                        <ListTodo className="w-3 h-3 text-blue-400" />
                        <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">
                          {totalTasks} {isRTL ? 'مهام' : 'Tasks'}
                        </span>
                      </div>
                      {totalTasks > 0 && (
                        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                          <CheckSquare className="w-3 h-3 text-emerald-400" />
                          <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">
                            {completedTasks}
                          </span>
                        </div>
                      )}
                    </div>
                    <h3 className="text-xl font-bold text-white pt-1">{project.name}</h3>
                  </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="text-white/40 glass-hover rounded-xl">
                      <MoreVertical className="w-5 h-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align={isRTL ? 'start' : 'end'} className="glass border-white/10 text-white">
                    <DropdownMenuItem className="hover:bg-white/10 cursor-pointer">{isRTL ? 'تعديل' : 'Edit'}</DropdownMenuItem>
                    <DropdownMenuItem className="hover:bg-white/10 cursor-pointer">{isRTL ? 'إدارة الفريق' : 'Manage Team'}</DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => handleDeleteProject(project.id)}
                      className="text-red-400 hover:bg-red-500/10 cursor-pointer"
                    >
                      {isRTL ? 'حذف' : 'Delete'}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <div className="flex-1 mt-4">
                <p className="text-sm text-white/50 line-clamp-2 mb-6 font-medium">
                  {project.description}
                </p>
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider">
                    <span className="text-white/30">{isRTL ? 'الإنجاز' : 'Progress'}</span>
                    <span className="text-white/70">{project.completionRate}%</span>
                  </div>
                  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 transition-all duration-500" style={{ width: `${project.completionRate}%` }} />
                  </div>
                </div>
              </div>
              <div className="mt-8 pt-6 border-t border-white/5 flex flex-col gap-4">
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center -space-x-2 rtl:space-x-reverse">
                    {/* Placeholder for members, could be integrated with user collection */}
                    {[1, 2, 3].map((_, i) => (
                      <Avatar key={i} className="w-8 h-8 border-2 border-[#0f172a]">
                        <AvatarImage src={`https://i.pravatar.cc/150?u=${i + project.id}`} />
                        <AvatarFallback>U</AvatarFallback>
                      </Avatar>
                    ))}
                    <div className="w-8 h-8 rounded-full bg-white/10 border-2 border-[#0f172a] flex items-center justify-center text-[10px] font-bold text-white/50">
                      +2
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-white/40 font-bold uppercase tracking-wider bg-white/5 px-3 py-1.5 rounded-full">
                    <CalendarIcon className="w-3 h-3" />
                    {project.endDate.split('T')[0]}
                  </div>
                </div>
                <div className="flex items-center gap-2 border-t border-white/5 pt-4 w-full text-[11px] font-medium">
                  <Circle className="w-2 h-2 fill-blue-500 text-blue-500" />
                  <span className="text-white/30">{isRTL ? 'مدير المشروع:' : 'Project Manager:'}</span>
                  <span className="font-bold text-white/70">{project.managerId === 'system' ? 'System' : 'Assigned Manager'}</span>
                </div>
              </div>
            </div>
            </motion.div>
          );
        })}
      </div>
      
      {filteredProjects.length === 0 && !loading && (
        <div className="flex flex-col items-center justify-center p-20 glass rounded-3xl border border-white/10 bg-white/5 text-center">
          <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6 border border-white/10">
            <Briefcase className="w-10 h-10 text-white/20" />
          </div>
          <p className="text-white/40 font-bold uppercase tracking-widest mb-6 max-w-xs">
            {isRTL ? 'لا توجد مشاريع حالياً. ابدأ بإضافة مشروعك الأول' : 'No projects found. Start by adding your first project'}
          </p>
          <Button 
            onClick={() => setIsDialogOpen(true)}
            className="gap-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border border-blue-600/30 rounded-xl px-8"
          >
            <Plus className="w-4 h-4" />
            {isRTL ? 'أضف مشروعك الأول' : 'Add First Project'}
          </Button>
        </div>
      )}
    </div>
  );
}
