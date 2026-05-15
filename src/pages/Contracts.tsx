import { useState } from 'react';
import { motion } from 'motion/react';
import { 
  FileText, 
  Download, 
  Eye, 
  Trash2, 
  Search, 
  Filter,
  CheckCircle2,
  Clock,
  Plus,
  PenTool,
  ShieldCheck
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';

const contracts = [
  { id: '1', name: 'Software Engineer Agreement', employee: 'Karim Ibrahim', type: 'Full-time', status: 'signed', date: '2026-01-10', expiry: '2028-01-10' },
  { id: '2', name: 'Project Consultant Contract', employee: 'Ahmed Hassan', type: 'Contract', status: 'pending', date: '2026-05-01', expiry: '2027-05-01' },
  { id: '3', name: 'UI/UX Internship Agreement', employee: 'Sarah Mohamed', type: 'Internship', status: 'signed', date: '2026-03-15', expiry: '2026-09-15' },
  { id: '4', name: 'External Marketing Contract', employee: 'Global Ads Co.', type: 'External', status: 'expired', date: '2024-01-01', expiry: '2025-01-01' },
];

export function ContractsPage({ isRTL }: { isRTL: boolean }) {
  const [filter] = useState('');

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'signed': return <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/20 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider gap-2"><CheckCircle2 className="w-3 h-3" /> {isRTL ? 'موقع' : 'Signed'}</Badge>;
      case 'pending': return <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/20 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider gap-2"><Clock className="w-3 h-3" /> {isRTL ? 'قيد الانتظار' : 'Pending'}</Badge>;
      case 'expired': return <Badge className="bg-red-500/20 text-red-400 border-red-500/20 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">{isRTL ? 'منتهي' : 'Expired'}</Badge>;
      default: return <Badge variant="secondary" className="bg-white/10 text-white/70 border-0">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">{isRTL ? 'العقود الإلكترونية' : 'Digital Contracts'}</h1>
          <p className="text-white/40 mt-1 uppercase text-xs tracking-widest font-bold">{isRTL ? 'إدارة وأرشفة عقود الموظفين والشركات' : 'Manage and archive employee and corporate contracts'}</p>
        </div>
        <div className="flex gap-4">
           <Button variant="ghost" className="gap-2 h-11 glass glass-hover text-white/70 border-0 rounded-xl px-6">
            <ShieldCheck className="w-5 h-5 text-blue-400" />
            {isRTL ? 'الأمان' : 'Security'}
          </Button>
          <Button className="gap-2 h-11 px-6 bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-lg shadow-blue-500/20 border-0">
            <Plus className="w-5 h-5" />
            {isRTL ? 'عقد جديد' : 'New Contract'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 glass rounded-3xl p-6 border border-white/10 h-fit">
          <div className="mb-6">
            <h2 className="text-sm font-bold text-white uppercase tracking-widest">{isRTL ? 'نظرة سريعة' : 'Quick Insights'}</h2>
          </div>
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/5 p-4 rounded-2xl text-center border border-white/5">
                <p className="text-2xl font-bold text-white tracking-tight">84</p>
                <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest mt-1">{isRTL ? 'إجمالي العقود' : 'Total'}</p>
              </div>
              <div className="bg-emerald-500/10 p-4 rounded-2xl text-center border border-emerald-500/10">
                <p className="text-2xl font-bold text-emerald-400 tracking-tight">72</p>
                <p className="text-[10px] font-bold text-emerald-400/40 uppercase tracking-widest mt-1">{isRTL ? 'موقعة' : 'Signed'}</p>
              </div>
            </div>

            <div className="space-y-4 pt-6 border-t border-white/5">
               <h4 className="text-[10px] font-bold text-white/40 uppercase tracking-widest">{isRTL ? 'أحدث الموقعين' : 'Recent Signatures'}</h4>
               {[1, 2, 3].map(i => (
                 <div key={i} className="flex items-center gap-3 group">
                   <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[10px] font-bold text-white/30 group-hover:bg-blue-500/20 group-hover:text-blue-400 transition-colors">
                     {i}
                   </div>
                   <div className="flex-1">
                     <p className="text-xs font-bold text-white/90 group-hover:text-white transition-colors">User {i}</p>
                     <p className="text-[10px] text-white/30 font-bold uppercase tracking-tighter">{i}h ago</p>
                   </div>
                   <PenTool className="w-3 h-3 text-white/20" />
                 </div>
               ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 glass rounded-3xl overflow-hidden border border-white/10">
          <div className="p-4 border-b border-white/10 flex flex-col md:flex-row gap-4 bg-white/5">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
              <Input 
                placeholder={isRTL ? 'ابحث عن عقد...' : 'Search contracts...'} 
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
                  <TableHead className={cn("text-white/40 font-bold uppercase text-[10px] tracking-widest px-6", isRTL ? 'text-right' : 'text-left')}>{isRTL ? 'العقد' : 'Contract'}</TableHead>
                  <TableHead className="text-white/40 font-bold uppercase text-[10px] tracking-widest">{isRTL ? 'الموظف' : 'Employee'}</TableHead>
                  <TableHead className="text-white/40 font-bold uppercase text-[10px] tracking-widest">{isRTL ? 'الحالة' : 'Status'}</TableHead>
                  <TableHead className="text-white/40 font-bold uppercase text-[10px] tracking-widest text-center">{isRTL ? 'إجراءات' : 'Actions'}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {contracts.map((contract) => (
                  <TableRow key={contract.id} className="border-white/5 hover:bg-white/5 transition-colors group">
                    <TableCell className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="p-2 bg-blue-500/10 rounded-xl border border-blue-500/10">
                          <FileText className="w-5 h-5 text-blue-400" />
                        </div>
                        <div>
                          <p className="font-bold text-white group-hover:text-blue-400 transition-colors">{contract.name}</p>
                          <p className="text-[10px] text-white/30 font-bold uppercase tracking-widest">{contract.type}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm font-bold text-white/60">{contract.employee}</span>
                    </TableCell>
                    <TableCell>{getStatusBadge(contract.status)}</TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-2">
                        <Button variant="ghost" size="icon" className="w-9 h-9 text-white/30 hover:text-blue-400 glass-hover rounded-xl">
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="w-9 h-9 text-white/30 hover:text-blue-400 glass-hover rounded-xl">
                          <Download className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="w-9 h-9 text-white/30 hover:text-red-400 glass-hover rounded-xl">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  );
}
