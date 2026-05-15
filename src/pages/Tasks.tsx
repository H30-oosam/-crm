import { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Plus, 
  Search, 
  GripVertical,
  MoreVertical,
  Clock,
  MessageSquare,
  Paperclip,
  CheckCircle2,
  Loader2,
  Calendar as CalendarIcon
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { useFirestoreCollection } from '@/src/hooks/useFirestore';
import { Task, Project, User } from '@/src/types';
import { dbService } from '@/src/services/db';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function TasksPage({ isRTL }: { isRTL: boolean }) {
  const { data: allTasks, loading } = useFirestoreCollection<Task>('tasks');
  const { data: projects } = useFirestoreCollection<Project>('projects');
  const { data: users } = useFirestoreCollection<User>('users');

  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newTask, setNewTask] = useState<Partial<Task>>({
    title: '',
    description: '',
    projectId: '',
    assigneeId: '',
    priority: 'medium',
    status: 'todo',
    dueDate: new Date().toISOString().split('T')[0],
    completionRate: 0,
    subtasks: []
  });

  const filteredTasks = allTasks.filter(task => {
    const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
    const matchesAssignee = assigneeFilter === 'all' || task.assigneeId === assigneeFilter;
    const matchesSearch = (task.title?.toLowerCase() || '').includes(searchQuery.toLowerCase()) || 
                         (task.description?.toLowerCase() || '').includes(searchQuery.toLowerCase());
    return matchesPriority && matchesAssignee && matchesSearch;
  });

  const columns: Record<string, Task[]> = {
    todo: filteredTasks.filter(t => t.status === 'todo'),
    in_progress: filteredTasks.filter(t => t.status === 'in_progress'),
    review: filteredTasks.filter(t => t.status === 'review'),
    done: filteredTasks.filter(t => t.status === 'done'),
  };

  const getPriorityColor = (priority: string) => {
    switch(priority) {
      case 'urgent': return 'bg-red-500/20 text-red-400 border-red-500/20';
      case 'high': return 'bg-orange-500/20 text-orange-400 border-orange-500/20';
      case 'medium': return 'bg-blue-500/20 text-blue-400 border-blue-500/20';
      default: return 'bg-white/10 text-white/50 border-white/10';
    }
  };

  const columnTitles: Record<string, string> = isRTL ? {
    todo: 'بانتظار التنفيذ',
    in_progress: 'قيد العمل',
    review: 'قيد المراجعة',
    done: 'مكتمل'
  } : {
    todo: 'To Do',
    in_progress: 'In Progress',
    review: 'Review',
    done: 'Done'
  };

  const handleUpdateStatus = async (taskId: string, newStatus: string) => {
    try {
      await dbService.update('tasks', taskId, { status: newStatus as any });
      toast.success(isRTL ? 'تم تحديث الحالة' : 'Status updated');
    } catch (e) {
      toast.error(isRTL ? 'فشل التحديث' : 'Update failed');
    }
  };

  const handleToggleSubtask = async (task: Task, subtaskId: string) => {
    const updatedSubtasks = task.subtasks.map(st => 
      st.id === subtaskId ? { ...st, completed: !st.completed } : st
    );
    
    const completedCount = updatedSubtasks.filter(st => st.completed).length;
    const totalCount = updatedSubtasks.length;
    const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : task.completionRate;

    try {
      await dbService.update('tasks', task.id, { 
        subtasks: updatedSubtasks,
        completionRate: completionRate
      });
      if (selectedTask?.id === task.id) {
        setSelectedTask({ ...task, subtasks: updatedSubtasks, completionRate });
      }
    } catch (e) {
      toast.error(isRTL ? 'فشل تحديث المهام الفرعية' : 'Failed to update subtasks');
    }
  };

  const handleCreateTask = async () => {
    if (!newTask.title || !newTask.projectId || !newTask.assigneeId) {
      toast.error(isRTL ? 'يرجى ملء الحقول المطلوبة' : 'Please fill required fields');
      return;
    }

    setIsSubmitting(true);
    try {
      await dbService.add('tasks', newTask as any);
      toast.success(isRTL ? 'تم إنشاء المهمة بنجاح' : 'Task created successfully');
      setIsDialogOpen(false);
      setNewTask({
        title: '',
        description: '',
        projectId: '',
        assigneeId: '',
        priority: 'medium',
        status: 'todo',
        dueDate: new Date().toISOString().split('T')[0],
        completionRate: 0,
        subtasks: []
      });
    } catch (e) {
      toast.error(isRTL ? 'فشل إنشاء المهمة' : 'Failed to create task');
    } finally {
      setIsSubmitting(false);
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
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">{isRTL ? 'المهام' : 'Tasks'}</h1>
          <p className="text-white/40 mt-1 uppercase text-xs tracking-widest font-bold">{isRTL ? 'تتبع وإدارة مهام الفريق عبر لوحة Kanban' : 'Track and manage team tasks via Kanban board'}</p>
        </div>
        <Button 
          onClick={() => setIsDialogOpen(true)}
          className="gap-2 h-11 px-6 bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-lg shadow-blue-500/20 border-0"
        >
          <Plus className="w-5 h-5" />
          {isRTL ? 'مهمة جديدة' : 'New Task'}
        </Button>
      </div>
 
      <div className="flex flex-col md:flex-row gap-4 glass p-4 rounded-2xl border border-white/10">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          <Input 
            placeholder={isRTL ? 'البحث في المهام...' : 'Search tasks...'} 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-white/5 border-white/5 rounded-xl h-10 text-xs font-bold"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-black tracking-widest text-white/30 whitespace-nowrap">{isRTL ? 'الأولوية:' : 'Priority:'}</span>
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-[120px] bg-white/5 border-white/5 rounded-xl h-10 text-[10px] font-black uppercase tracking-widest">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="glass border-white/10 text-white">
                <SelectItem value="all">{isRTL ? 'الكل' : 'All'}</SelectItem>
                <SelectItem value="urgent">{isRTL ? 'عاجل' : 'Urgent'}</SelectItem>
                <SelectItem value="high">{isRTL ? 'عالي' : 'High'}</SelectItem>
                <SelectItem value="medium">{isRTL ? 'متوسط' : 'Medium'}</SelectItem>
                <SelectItem value="low">{isRTL ? 'منخفض' : 'Low'}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-black tracking-widest text-white/30 whitespace-nowrap">{isRTL ? 'الموظف:' : 'Assignee:'}</span>
            <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
              <SelectTrigger className="w-[160px] bg-white/5 border-white/5 rounded-xl h-10 text-[10px] font-black uppercase tracking-widest">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="glass border-white/10 text-white">
                <SelectItem value="all">{isRTL ? 'الكل' : 'All'}</SelectItem>
                {users.map(user => (
                  <SelectItem key={user.id} value={user.id}>{user.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {(priorityFilter !== 'all' || assigneeFilter !== 'all' || searchQuery !== '') && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => {
                setPriorityFilter('all');
                setAssigneeFilter('all');
                setSearchQuery('');
              }}
              className="text-red-400 hover:text-red-300 hover:bg-red-500/10 text-[10px] font-black uppercase tracking-widest h-10 rounded-xl"
            >
              {isRTL ? 'إعادة تعيين' : 'Reset'}
            </Button>
          )}
        </div>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass border-white/10 text-white max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">{isRTL ? 'إضافة مهمة جديدة' : 'Add New Task'}</DialogTitle>
            <DialogDescription className="text-white/40">
              {isRTL ? 'أدخل تفاصيل المهمة والمسئول عنها' : 'Enter task details and assign it to a team member'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-black tracking-widest text-white/30">{isRTL ? 'عنوان المهمة' : 'Task Title'}</Label>
              <Input 
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                placeholder={isRTL ? 'مثال: تصميم الواجهة' : 'e.g. Design Interface'} 
                className="bg-white/5 border-white/10 rounded-xl"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-black tracking-widest text-white/30">{isRTL ? 'المشروع' : 'Project'}</Label>
                <Select 
                  value={newTask.projectId} 
                  onValueChange={(val) => setNewTask({ ...newTask, projectId: val })}
                >
                  <SelectTrigger className="bg-white/5 border-white/10 rounded-xl">
                    <SelectValue placeholder={isRTL ? 'اختر المشروع' : 'Select Project'} />
                  </SelectTrigger>
                  <SelectContent className="glass border-white/10 text-white">
                    {projects.map((p) => (
                      <SelectItem key={p.id} value={p.id} className="hover:bg-white/10 focus:bg-white/10">{p.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-black tracking-widest text-white/30">{isRTL ? 'المسئول' : 'Assignee'}</Label>
                <Select 
                  value={newTask.assigneeId} 
                  onValueChange={(val) => setNewTask({ ...newTask, assigneeId: val })}
                >
                  <SelectTrigger className="bg-white/5 border-white/10 rounded-xl">
                    <SelectValue placeholder={isRTL ? 'اختر الموظف' : 'Select Employee'} />
                  </SelectTrigger>
                  <SelectContent className="glass border-white/10 text-white">
                    {users.map((u) => (
                      <SelectItem key={u.id} value={u.id} className="hover:bg-white/10 focus:bg-white/10">{u.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-black tracking-widest text-white/30">{isRTL ? 'الأولوية' : 'Priority'}</Label>
                <Select 
                  value={newTask.priority} 
                  onValueChange={(val: any) => setNewTask({ ...newTask, priority: val })}
                >
                  <SelectTrigger className="bg-white/5 border-white/10 rounded-xl">
                    <SelectValue placeholder={isRTL ? 'اختر الأولوية' : 'Select Priority'} />
                  </SelectTrigger>
                  <SelectContent className="glass border-white/10 text-white">
                    <SelectItem value="low" className="hover:bg-white/10 focus:bg-white/10">{isRTL ? 'منخفضة' : 'Low'}</SelectItem>
                    <SelectItem value="medium" className="hover:bg-white/10 focus:bg-white/10">{isRTL ? 'متوسطة' : 'Medium'}</SelectItem>
                    <SelectItem value="high" className="hover:bg-white/10 focus:bg-white/10">{isRTL ? 'عالية' : 'High'}</SelectItem>
                    <SelectItem value="urgent" className="hover:bg-white/10 focus:bg-white/10">{isRTL ? 'عاجل' : 'Urgent'}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-black tracking-widest text-white/30">{isRTL ? 'تاريخ الاستحقاق' : 'Due Date'}</Label>
                <div className="relative">
                  <Input 
                    type="date"
                    value={newTask.dueDate}
                    onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                    className="bg-white/5 border-white/10 rounded-xl pl-10"
                  />
                  <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-black tracking-widest text-white/30">{isRTL ? 'الوصف' : 'Description'}</Label>
              <Textarea 
                value={newTask.description}
                onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                placeholder={isRTL ? 'شرح للمهمة المطلوبة...' : 'Details about the task...'} 
                className="bg-white/5 border-white/10 rounded-xl min-h-[100px]"
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button 
              variant="ghost" 
              onClick={() => setIsDialogOpen(false)}
              className="rounded-xl glass hover:bg-white/10 text-white border-0"
            >
              {isRTL ? 'إلغاء' : 'Cancel'}
            </Button>
            <Button 
              onClick={handleCreateTask}
              disabled={isSubmitting}
              className="bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-lg shadow-blue-500/20 border-0 min-w-[120px]"
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : (isRTL ? 'إنشاء المهمة' : 'Create Task')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="glass border-white/10 text-white max-w-lg">
          <DialogHeader>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="outline" className={cn("text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full", selectedTask && getPriorityColor(selectedTask.priority))}>
                {selectedTask?.priority}
              </Badge>
              <div className="text-[10px] font-black text-blue-400 uppercase tracking-widest px-2 py-1 bg-blue-400/5 rounded-lg border border-blue-400/10">
                {projects.find(p => p.id === selectedTask?.projectId)?.name || (isRTL ? 'مشروع عام' : 'General Project')}
              </div>
            </div>
            <DialogTitle className="text-xl font-bold">{selectedTask?.title}</DialogTitle>
          </DialogHeader>

          <div className="space-y-6 py-4">
            <div className="space-y-2">
              <h5 className="text-[10px] uppercase font-black tracking-widest text-white/30">{isRTL ? 'الوصف' : 'Description'}</h5>
              <p className="text-sm text-white/70 leading-relaxed bg-white/5 p-4 rounded-2xl border border-white/5">
                {selectedTask?.description || (isRTL ? 'لا يوجد وصف متاح' : 'No description available')}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <h5 className="text-[10px] uppercase font-black tracking-widest text-white/30">{isRTL ? 'المسئول' : 'Assignee'}</h5>
                <div className="flex items-center gap-3 bg-white/5 p-3 rounded-2xl border border-white/5">
                  <Avatar className="w-8 h-8">
                    <AvatarImage src={`https://i.pravatar.cc/150?u=${selectedTask?.assigneeId}`} />
                    <AvatarFallback className="bg-white/10">U</AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-bold text-white/80">
                    {users.find(u => u.id === selectedTask?.assigneeId)?.name || 'N/A'}
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <h5 className="text-[10px] uppercase font-black tracking-widest text-white/30">{isRTL ? 'تاريخ الاستحقاق' : 'Due Date'}</h5>
                <div className="flex items-center gap-3 bg-white/5 p-3 rounded-2xl border border-white/5">
                  <Clock className="w-4 h-4 text-white/30" />
                  <span className="text-sm font-bold text-white/80">{selectedTask?.dueDate.split('T')[0]}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h5 className="text-[10px] uppercase font-black tracking-widest text-white/30">{isRTL ? 'نسبة الإنجاز' : 'Completion Rate'}</h5>
                <span className="text-xs font-bold text-blue-400">{selectedTask?.completionRate || 0}%</span>
              </div>
              <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${selectedTask?.completionRate || 0}%` }}
                  className="h-full bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.5)]" 
                />
              </div>
            </div>

            {selectedTask?.subtasks && selectedTask.subtasks.length > 0 && (
              <div className="space-y-3">
                <h5 className="text-[10px] uppercase font-black tracking-widest text-white/30">{isRTL ? 'المهام الفرعية' : 'Subtasks'}</h5>
                <div className="space-y-2">
                  {selectedTask.subtasks.map((st) => (
                    <div 
                      key={st.id}
                      onClick={() => handleToggleSubtask(selectedTask, st.id)}
                      className="flex items-center gap-3 p-3 bg-white/5 border border-white/5 rounded-xl cursor-pointer hover:bg-white/10 transition-colors group"
                    >
                      <div className={cn(
                        "w-5 h-5 rounded-md border flex items-center justify-center transition-all",
                        st.completed ? "bg-emerald-500 border-emerald-500" : "border-white/20"
                      )}>
                        {st.completed && <CheckCircle2 className="w-3 h-3 text-white" />}
                      </div>
                      <span className={cn(
                        "text-sm transition-all",
                        st.completed ? "text-white/30 line-through" : "text-white/80"
                      )}>
                        {st.title}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button 
              variant="ghost" 
              onClick={() => setIsDetailOpen(false)}
              className="rounded-xl glass hover:bg-white/10 text-white border-0"
            >
              {isRTL ? 'إغلاق' : 'Close'}
            </Button>
            {selectedTask?.status !== 'done' && (
              <Button 
                onClick={() => {
                  handleUpdateStatus(selectedTask!.id, 'done');
                  setIsDetailOpen(false);
                }}
                className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow-lg shadow-emerald-500/20 border-0"
              >
                <CheckCircle2 className="w-4 h-4 mr-2" />
                {isRTL ? 'تحديد كمكتمل' : 'Mark as Done'}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <div className="flex-1 overflow-x-auto pb-4">
        <div className="flex gap-6 min-w-max h-full">
          {Object.entries(columns).map(([colId, tasks]) => (
            <div key={colId} className="w-80 flex flex-col gap-4">
              <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-3">
                  <h3 className="font-bold text-white/90 text-sm">{columnTitles[colId]}</h3>
                  <div className="glass px-2 py-0.5 rounded-full text-[10px] font-bold text-white/40">
                    {tasks.length}
                  </div>
                </div>
                <Button variant="ghost" size="icon" className="w-8 h-8 text-white/30 glass-hover rounded-lg">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>

              <div className="flex-1 space-y-4 min-h-[500px] glass rounded-3xl p-3 border border-dashed border-white/10 bg-white/[0.02]">
                {tasks.map((task) => (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ y: -2 }}
                    className="cursor-pointer"
                    onClick={() => {
                      setSelectedTask(task);
                      setIsDetailOpen(true);
                    }}
                  >
                    <div className="glass rounded-2xl border-white/5 group hover:bg-white/10 transition-all duration-300">
                      <div className="p-4 pb-2 space-y-3">
                        <div className="flex items-center justify-between">
                          <Badge variant="outline" className={cn("text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full", getPriorityColor(task.priority))}>
                            {isRTL ? (task.priority === 'urgent' ? 'عاجل' : task.priority === 'high' ? 'عالي' : task.priority === 'medium' ? 'متوسط' : 'منخفض') : task.priority}
                          </Badge>
                          <div className="text-[9px] font-black text-blue-400 uppercase tracking-widest px-2 py-1 bg-blue-400/5 rounded-lg border border-blue-400/10">
                            {projects.find(p => p.id === task.projectId)?.name || (isRTL ? 'مشروع عام' : 'General Project')}
                          </div>
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="w-6 h-6 text-white/40 glass-hover">
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="glass border-white/10 text-white">
                                {Object.entries(columnTitles).map(([id, title]) => (
                                  <DropdownMenuItem 
                                    key={id}
                                    onClick={() => handleUpdateStatus(task.id, id)}
                                    className="hover:bg-white/10 focus:bg-white/10 cursor-pointer text-[11px] font-bold uppercase tracking-wider"
                                  >
                                    {isRTL ? 'نقل إلى ' : 'Move to '}{title}
                                  </DropdownMenuItem>
                                ))}
                                <DropdownMenuItem 
                                  onClick={async () => {
                                    if(confirm(isRTL ? 'حذف هذه المهمة؟' : 'Delete this task?')) {
                                      await dbService.delete('tasks', task.id);
                                      toast.success(isRTL ? 'تم الحذف' : 'Deleted');
                                    }
                                  }}
                                  className="text-red-400 hover:bg-red-500/10 focus:bg-red-500/10 cursor-pointer text-[11px] font-bold uppercase tracking-wider"
                                >
                                  {isRTL ? 'حذف المهمة' : 'Delete Task'}
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                        <h4 className="font-bold text-white group-hover:text-blue-400 transition-colors leading-tight">
                          {task.title}
                        </h4>
                        
                        {task.subtasks && task.subtasks.length > 0 && (
                          <div className="space-y-2 pb-2">
                             {task.subtasks.map((st) => (
                               <div 
                                 key={st.id}
                                 className="flex items-center gap-2 group/st"
                                 onClick={(e) => {
                                   e.stopPropagation();
                                   handleToggleSubtask(task, st.id);
                                 }}
                               >
                                 <div className={cn(
                                   "w-4 h-4 rounded border flex items-center justify-center transition-all flex-shrink-0",
                                   st.completed ? "bg-emerald-500 border-emerald-500" : "border-white/20 group-hover/st:border-white/40"
                                 )}>
                                   {st.completed && <CheckCircle2 className="w-2.5 h-2.5 text-white" />}
                                 </div>
                                 <span className={cn(
                                   "text-[10px] transition-all truncate",
                                   st.completed ? "text-white/20 line-through" : "text-white/60"
                                 )}>
                                   {st.title}
                                 </span>
                               </div>
                             ))}
                          </div>
                        )}
                      </div>
                      <div className="p-4 pt-0 space-y-4">
                        <div className="flex items-center gap-3 text-[10px] text-white/40 font-bold uppercase tracking-widest bg-white/5 p-2 rounded-xl">
                          <Clock className="w-3 h-3" />
                          {task.dueDate.split('T')[0]}
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-white/5">
                          <div className="flex items-center gap-3 text-white/30">
                            <div className="flex items-center gap-1">
                              <MessageSquare className="w-3 h-3" />
                              <span className="text-[9px] font-bold">{0}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Paperclip className="w-3 h-3" />
                              <span className="text-[9px] font-bold">{0}</span>
                            </div>
                          </div>
                          <Avatar className="w-7 h-7 border border-[#0f172a] shadow-sm">
                            <AvatarImage src={`https://i.pravatar.cc/150?u=${task.assigneeId}`} />
                            <AvatarFallback className="bg-white/10 text-white text-[10px]">U</AvatarFallback>
                          </Avatar>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
