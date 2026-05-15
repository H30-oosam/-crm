import { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Plus, 
  Search, 
  Filter, 
  Download,
  Mail,
  Phone,
  Briefcase,
  MapPin,
  MoreHorizontal,
  Loader2
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useFirestoreCollection } from '@/src/hooks/useFirestore';
import { User, Task } from '@/src/types';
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

export function EmployeesPage({ isRTL }: { isRTL: boolean }) {
  const { data: employees, loading } = useFirestoreCollection<User>('users');
  const { data: tasks } = useFirestoreCollection<Task>('tasks');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newEmployee, setNewEmployee] = useState({
    name: '',
    email: '',
    role: 'employee',
    departmentId: 'Software',
    phoneNumber: ''
  });

  const filteredEmployees = employees.filter(e => 
    e.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    e.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddEmployee = async () => {
    if (!newEmployee.name || !newEmployee.email) {
      toast.error(isRTL ? 'يرجى ملء الحقول المطلوبة' : 'Please fill required fields');
      return;
    }
    
    setIsSubmitting(true);
    try {
      await dbService.add('users', {
        ...newEmployee,
        avatarUrl: `https://i.pravatar.cc/150?u=${Math.random()}`,
        createdAt: new Date().toISOString(),
        role: 'employee'
      });
      toast.success(isRTL ? 'تم إضافة الموظف' : 'Employee added');
      setIsDialogOpen(false);
      setNewEmployee({ name: '', email: '', role: 'employee', departmentId: 'Software', phoneNumber: '' });
    } catch (e) {
      toast.error(isRTL ? 'فشل الإضافة' : 'Failed to add');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusBadge = (status: string | undefined) => {
    switch(status) {
      case 'active': 
        return <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/20 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">{isRTL ? 'نشط' : 'Active'}</Badge>;
      case 'on_leave': 
        return <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/20 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">{isRTL ? 'في إجازة' : 'On Leave'}</Badge>;
      default: 
        return <Badge variant="secondary" className="bg-white/10 text-white/70 border-0">{status || 'Active'}</Badge>;
    }
  };

  const handleTerminate = async (id: string) => {
    if (confirm(isRTL ? 'هل أنت متأكد من إنهاء خدمة هذا الموظف؟' : 'Are you sure you want to terminate this employee?')) {
      try {
        await dbService.delete('users', id);
        toast.success(isRTL ? 'تم إنهاء الخدمة' : 'Employee terminated');
      } catch (e) {
        toast.error(isRTL ? 'فشل الإجراء' : 'Failed to terminate');
      }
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
          <h1 className="text-3xl font-bold tracking-tight text-white">{isRTL ? 'الموظفين' : 'Employees'}</h1>
          <p className="text-white/40 mt-1 uppercase text-xs tracking-widest font-bold">{isRTL ? 'إدارة بيانات وأداء فريق العمل' : 'Manage company personnel and performance'}</p>
        </div>
        <div className="flex gap-4">
          <Button variant="ghost" className="gap-2 h-11 glass glass-hover text-white/70 border-0 rounded-xl px-6">
            <Download className="w-5 h-5 text-white/40" />
            {isRTL ? 'تصدير' : 'Export'}
          </Button>
          <Button 
            onClick={() => setIsDialogOpen(true)}
            className="gap-2 h-11 px-6 bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-lg shadow-blue-500/20 border-0"
          >
            <Plus className="w-5 h-5" />
            {isRTL ? 'إضافة موظف' : 'Add Employee'}
          </Button>
        </div>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass border-white/10 text-white max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">{isRTL ? 'إضافة موظف جديد' : 'Add New Employee'}</DialogTitle>
            <DialogDescription className="text-white/40">
              {isRTL ? 'أدخل البيانات الأساسية للموظف' : 'Enter basic details for the team member'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4 font-sans">
            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-black tracking-widest text-white/30">{isRTL ? 'اسم الموظف' : 'Employee Name'}</Label>
              <Input 
                value={newEmployee.name}
                onChange={(e) => setNewEmployee({ ...newEmployee, name: e.target.value })}
                className="bg-white/5 border-white/10 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-black tracking-widest text-white/30">{isRTL ? 'البريد الإلكتروني' : 'Email Address'}</Label>
              <Input 
                type="email"
                value={newEmployee.email}
                onChange={(e) => setNewEmployee({ ...newEmployee, email: e.target.value })}
                className="bg-white/5 border-white/10 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-black tracking-widest text-white/30">{isRTL ? 'رقم الهاتف' : 'Phone Number'}</Label>
              <Input 
                value={newEmployee.phoneNumber}
                onChange={(e) => setNewEmployee({ ...newEmployee, phoneNumber: e.target.value })}
                className="bg-white/5 border-white/10 rounded-xl"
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
              onClick={handleAddEmployee}
              disabled={isSubmitting}
              className="bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-lg border-0 min-w-[120px]"
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : (isRTL ? 'إضافة' : 'Add')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="glass rounded-3xl overflow-hidden border border-white/10">
        <div className="p-4 border-b border-white/10 flex flex-col md:flex-row gap-4 bg-white/5">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <Input 
              placeholder={isRTL ? 'ابحث بالاسم أو البريد الإلكتروني...' : 'Search by name or email...'} 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-11 bg-white/5 border-0 text-white placeholder:text-white/20 rounded-xl"
            />
          </div>
          <Button variant="ghost" className="gap-2 h-11 glass glass-hover text-white/70 border-0 rounded-xl px-6">
            <Filter className="w-4 h-4 text-white/30" />
            {isRTL ? 'تصفية' : 'Filter'}
          </Button>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-white/5">
              <TableRow className="border-white/10 hover:bg-transparent">
                <TableHead className={cn("text-white/40 font-bold uppercase text-[10px] tracking-widest px-6", isRTL ? 'text-right' : 'text-left')}>{isRTL ? 'الموظف' : 'Employee'}</TableHead>
                <TableHead className="text-white/40 font-bold uppercase text-[10px] tracking-widest">{isRTL ? 'القسم' : 'Department'}</TableHead>
                <TableHead className="text-white/40 font-bold uppercase text-[10px] tracking-widest">{isRTL ? 'المشاريع' : 'Projects'}</TableHead>
                <TableHead className="text-white/40 font-bold uppercase text-[10px] tracking-widest">{isRTL ? 'الحالة' : 'Status'}</TableHead>
                <TableHead className="text-white/40 font-bold uppercase text-[10px] tracking-widest text-center">{isRTL ? 'الإجراءات' : 'Actions'}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEmployees.map((employee) => (
                <TableRow key={employee.id} className="border-white/5 hover:bg-white/5 transition-colors group">
                  <TableCell className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <Avatar className="w-10 h-10 border border-white/10">
                        <AvatarImage src={employee.avatarUrl} />
                        <AvatarFallback className="bg-white/10 text-white">{employee.name[0]}</AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-bold text-white group-hover:text-blue-400 transition-colors">{employee.name}</div>
                        <div className="text-[10px] text-white/40 font-bold uppercase tracking-wider">{employee.role}</div>
                        <div className="text-[10px] text-white/20 truncate max-w-[150px]">{employee.email}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-white/60 font-medium text-sm">
                      <Briefcase className="w-3.5 h-3.5 text-white/20" />
                      {employee.departmentId || 'General'}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <Badge variant="outline" className="bg-white/5 text-white/70 border-white/10 px-3 py-1 font-bold text-[10px] rounded-full uppercase tracking-tighter w-fit">
                        {employee.projectId ? (isRTL ? 'مشروع نشط' : 'Active Project') : (isRTL ? 'غير معين' : 'Unassigned')}
                      </Badge>
                      <div className="text-[9px] font-black text-blue-400 uppercase tracking-widest px-2 group-hover:text-blue-300">
                        {tasks.filter(t => t.assigneeId === employee.id).length} {isRTL ? 'مهام معينة' : 'Assigned Tasks'}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{getStatusBadge(employee.role === 'employee' ? 'active' : 'active')}</TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-2">
                       <Button variant="ghost" size="icon" className="text-white/30 hover:text-blue-400 glass-hover rounded-lg">
                        <Mail className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="text-white/30 hover:text-blue-400 glass-hover rounded-lg">
                        <Phone className="w-4 h-4" />
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="text-white/30 hover:text-white glass-hover rounded-lg">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align={isRTL ? 'start' : 'end'} className="glass border-white/10 text-white">
                          <DropdownMenuItem className="hover:bg-white/10 focus:bg-white/10 cursor-pointer">{isRTL ? 'عرض الملف الشخصي' : 'View Profile'}</DropdownMenuItem>
                          <DropdownMenuItem className="hover:bg-white/10 focus:bg-white/10 cursor-pointer">{isRTL ? 'تعديل البيانات' : 'Edit Info'}</DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => handleTerminate(employee.id)}
                            className="text-red-400 hover:bg-red-500/10 focus:bg-red-500/10 cursor-pointer"
                          >
                            {isRTL ? 'إنهاء الخدمة' : 'Terminate'}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
      
      {filteredEmployees.length === 0 && !loading && (
        <div className="flex flex-col items-center justify-center p-20 glass rounded-3xl border border-white/10 bg-white/5">
          <p className="text-white/40 font-bold uppercase tracking-widest">
            {isRTL ? 'لا يوجد موظفين حالياً' : 'No employees found'}
          </p>
        </div>
      )}
    </div>
  );
}
