import { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Plus, 
  Search, 
  Phone,
  Mail,
  MoreVertical,
  ChevronRight,
  TrendingUp,
  UserPlus,
  Loader2
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { useFirestoreCollection } from '@/src/hooks/useFirestore';
import { Lead, Project } from '@/src/types';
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

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie
} from 'recharts';

const stages = ['New', 'Contacted', 'Qualified', 'Proposal', 'Negotiation', 'Closed'];
const stagesAR = ['جديد', 'تم التواصل', 'مؤهل', 'عرض سعر', 'تفاوض', 'مغلق'];

export function CRMPage({ isRTL }: { isRTL: boolean }) {
  const { data: leads, loading } = useFirestoreCollection<Lead>('leads');
  const { data: projects } = useFirestoreCollection<Project>('projects');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newLead, setNewLead] = useState({
    name: '',
    email: '',
    phone: '',
    status: 'new',
    pipelineStage: 'New',
    projectId: ''
  });

  const filteredLeads = leads.filter(l => 
    (l.name?.toLowerCase() || '').includes(searchQuery.toLowerCase()) || 
    (l.email?.toLowerCase() || '').includes(searchQuery.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'hot': return 'bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.3)]';
      case 'warm': return 'bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.3)]';
      default: return 'bg-white/20';
    }
  };

  const getStageIndex = (stage: string) => {
    const idx = stages.indexOf(stage);
    return idx === -1 ? 0 : idx;
  };

  const handleUpdateStage = async (leadId: string, stage: string) => {
    try {
      await dbService.update('leads', leadId, { pipelineStage: stage });
      toast.success(isRTL ? 'تم تحديث المرحلة' : 'Stage updated');
    } catch (e) {
      toast.error(isRTL ? 'فشل التحديث' : 'Update failed');
    }
  };

  const handleConvertToProject = async (lead: Lead) => {
    const confirmMsg = isRTL 
      ? `هل تريد تحويل العميل "${lead.name}" إلى مشروع جديد؟` 
      : `Convert lead "${lead.name}" to a new project?`;
      
    if (confirm(confirmMsg)) {
      try {
        const projectId = await dbService.add('projects', {
          name: lead.name,
          description: lead.notes || 'Project converted from CRM',
          status: 'planning',
          managerId: 'system',
          completionRate: 0,
          startDate: new Date().toISOString().split('T')[0],
          endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          departmentIds: []
        });
        
        await dbService.update('leads', lead.id, { 
          pipelineStage: 'Closed',
          projectId: projectId 
        });
        
        toast.success(isRTL ? 'تم تحويل العميل إلى مشروع بنجاح' : 'Lead converted to project successfully');
      } catch (e) {
        toast.error(isRTL ? 'فشل التحويل' : 'Conversion failed');
      }
    }
  };

  const handleAddLead = async () => {
    if (!newLead.name) {
      toast.error(isRTL ? 'يرجى إدخال اسم العميل' : 'Please enter lead name');
      return;
    }
    
    setIsSubmitting(true);
    try {
      await dbService.add('leads', {
        ...newLead,
        source: 'Manual',
        assigneeId: 'system',
        notes: '',
        createdAt: new Date().toISOString()
      });
      toast.success(isRTL ? 'تم إضافة العميل' : 'Lead added');
      setIsDialogOpen(false);
      setNewLead({ name: '', email: '', phone: '', status: 'warm', pipelineStage: 'New', projectId: '' });
    } catch (e) {
      toast.error(isRTL ? 'فشل الإضافة' : 'Failed to add');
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
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">{isRTL ? 'إدارة العملاء' : 'CRM - Leads'}</h1>
          <p className="text-white/40 mt-1 uppercase text-xs tracking-widest font-bold">{isRTL ? 'إدارة عملاء الشركة المحتملين ومسار المبيعات' : 'Manage potential clients and sales pipeline'}</p>
        </div>
        <div className="flex gap-4">
           <Button variant="ghost" className="gap-2 h-11 glass glass-hover text-white/70 border-0 rounded-xl px-6">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            {isRTL ? 'التقارير' : 'Analytics'}
          </Button>
          <Button 
            onClick={() => setIsDialogOpen(true)}
            className="gap-2 h-11 px-6 bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-lg shadow-blue-500/20 border-0"
          >
            <UserPlus className="w-5 h-5" />
            {isRTL ? 'عميل جديد' : 'New Lead'}
          </Button>
        </div>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="glass border-white/10 text-white max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">{isRTL ? 'إضافة عميل جديد' : 'Add New Lead'}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4 font-sans">
            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-black tracking-widest text-white/30">{isRTL ? 'اسم العميل' : 'Client Name'}</Label>
              <Input 
                value={newLead.name}
                onChange={(e) => setNewLead({ ...newLead, name: e.target.value })}
                className="bg-white/5 border-white/10 rounded-xl"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
               <div className="space-y-2">
                <Label className="text-[10px] uppercase font-black tracking-widest text-white/30">{isRTL ? 'البريد الإلكتروني' : 'Email'}</Label>
                <Input 
                  value={newLead.email}
                  onChange={(e) => setNewLead({ ...newLead, email: e.target.value })}
                  className="bg-white/5 border-white/10 rounded-xl"
                />
              </div>
               <div className="space-y-2">
                <Label className="text-[10px] uppercase font-black tracking-widest text-white/30">{isRTL ? 'الهاتف' : 'Phone'}</Label>
                <Input 
                  value={newLead.phone}
                  onChange={(e) => setNewLead({ ...newLead, phone: e.target.value })}
                  className="bg-white/5 border-white/10 rounded-xl"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-black tracking-widest text-white/30">{isRTL ? 'الحالة' : 'Status'}</Label>
              <Select value={newLead.status} onValueChange={(val) => setNewLead({ ...newLead, status: val })}>
                <SelectTrigger className="bg-white/5 border-white/10 rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="glass border-white/10 text-white">
                  <SelectItem value="new">{isRTL ? 'جديد' : 'New'}</SelectItem>
                  <SelectItem value="contacted">{isRTL ? 'تم التواصل' : 'Contacted'}</SelectItem>
                  <SelectItem value="qualified">{isRTL ? 'مؤهل' : 'Qualified'}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="ghost" onClick={() => setIsDialogOpen(false)} className="rounded-xl glass hover:bg-white/10 text-white border-0">
              {isRTL ? 'إلغاء' : 'Cancel'}
            </Button>
            <Button 
                onClick={handleAddLead}
                disabled={isSubmitting}
                className="bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-lg border-0 min-w-[120px]"
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : (isRTL ? 'إضافة العميل' : 'Add Lead')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 space-y-4">
           <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <Input 
              placeholder={isRTL ? 'البحث في العملاء...' : 'Search leads...'} 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-11 bg-white/5 border-0 text-white placeholder:text-white/20 rounded-xl"
            />
          </div>

          <div className="space-y-3">
            {filteredLeads.map((lead) => (
              <motion.div
                key={lead.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                whileHover={{ scale: 1.005 }}
              >
                <div className="glass rounded-3xl p-4 hover:bg-white/10 transition-all duration-300 group border border-white/5">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-4 min-w-[250px]">
                      <Avatar className="w-12 h-12 border border-white/10 shadow-sm">
                        <AvatarImage src={`https://i.pravatar.cc/150?u=${lead.id}`} />
                        <AvatarFallback className="bg-white/10 text-white">{lead.name[0]}</AvatarFallback>
                      </Avatar>
                      <div>
                        <h4 className="font-bold text-white flex items-center gap-2 group-hover:text-blue-400 transition-colors">
                          {lead.name}
                          <div className={cn("w-2 h-2 rounded-full", getStatusColor(lead.status || 'new').replace('orange-500', 'orange-400').replace('blue-500', 'blue-400').replace('slate-300', 'white/20'))} />
                        </h4>
                        <div className="flex items-center gap-2">
                          <p className="text-[10px] text-white/40 font-bold uppercase tracking-wider">{lead.email || 'No Email'}</p>
                          {lead.projectId && (
                            <Badge variant="outline" className="text-[8px] font-black uppercase text-blue-400 border-blue-400/20 py-0 tracking-tighter">
                              {projects.find(p => p.id === lead.projectId)?.name}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex-1 px-4">
                      <div className="flex items-center justify-between mb-2 text-[10px] font-black uppercase tracking-widest text-white/40">
                        <span>{isRTL ? stagesAR[getStageIndex(lead.pipelineStage)] : lead.pipelineStage}</span>
                        <span className="text-white/70">{lead.phone || 'N/A'}</span>
                      </div>
                      <div className="flex gap-1">
                        {stages.map((stageName, i) => (
                          <div 
                            key={i} 
                            onClick={() => handleUpdateStage(lead.id, stageName)}
                            className={cn(
                              "h-1.5 flex-1 rounded-full cursor-pointer transition-all hover:scale-y-150",
                              i <= getStageIndex(lead.pipelineStage) ? "bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.3)]" : "bg-white/5"
                            )} 
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="icon" className="w-9 h-9 text-white/30 hover:text-blue-400 glass-hover rounded-xl">
                        <Phone className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="w-9 h-9 text-white/30 hover:text-blue-400 glass-hover rounded-xl">
                        <Mail className="w-4 h-4" />
                      </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="w-9 h-9 text-white/30 hover:text-white glass-hover rounded-xl">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align={isRTL ? 'start' : 'end'} className="glass border-white/10 text-white">
                            {!lead.projectId && (
                               <DropdownMenuItem 
                                onClick={() => handleConvertToProject(lead)}
                                className="hover:bg-blue-500/10 focus:bg-blue-500/10 cursor-pointer text-blue-400 font-bold"
                              >
                                {isRTL ? 'تحويل إلى مشروع' : 'Convert to Project'}
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem className="hover:bg-white/10 focus:bg-white/10 cursor-pointer">{isRTL ? 'تعديل البيانات' : 'Edit Lead'}</DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={async () => {
                                if(confirm(isRTL ? 'حذف العميل؟' : 'Delete lead?')) {
                                  await dbService.delete('leads', lead.id);
                                  toast.success(isRTL ? 'تم الحذف' : 'Deleted');
                                }
                              }}
                              className="text-red-400 hover:bg-red-500/10 focus:bg-red-500/10 cursor-pointer"
                            >
                              {isRTL ? 'حذف العميل' : 'Delete Lead'}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass rounded-3xl p-6 border border-white/10">
            <h2 className="text-sm font-bold text-white mb-6 uppercase tracking-widest text-[10px] text-white/40">
              {isRTL ? 'توزيع العملاء' : 'Lead Distribution'}
            </h2>
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Hot', value: leads.filter(l => l.status === 'hot').length },
                      { name: 'Warm', value: leads.filter(l => l.status === 'warm').length },
                      { name: 'Qualified', value: leads.filter(l => l.status === 'qualified').length },
                      { name: 'New', value: leads.filter(l => l.status === 'new').length },
                    ]}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    <Cell fill="#f97316" />
                    <Cell fill="#3b82f6" />
                    <Cell fill="#10b981" />
                    <Cell fill="#6366f1" />
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="stat-card p-6 bg-gradient-to-br from-blue-600/40 to-indigo-600/40 text-white border-blue-500/30">
            <h2 className="text-sm font-bold mb-6 flex items-center gap-2">
               📊 {isRTL ? 'إحصائيات الشهر' : 'Monthly Performance'}
            </h2>
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <span className="text-white/60 text-xs font-bold uppercase tracking-wider">{isRTL ? 'عملاء جدد' : 'New Leads'}</span>
                <span className="text-2xl font-bold tracking-tight">{leads.length}</span>
              </div>
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <span className="text-white/60 text-xs font-bold uppercase tracking-wider">{isRTL ? 'صفقات رابحة' : 'Won Deals'}</span>
                <span className="text-2xl font-bold text-emerald-400 tracking-tight">{leads.filter(l => l.pipelineStage === 'Closed').length}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
