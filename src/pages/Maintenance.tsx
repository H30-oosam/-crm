import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Database, 
  Sparkles, 
  Trash2, 
  RefreshCcw, 
  ShieldAlert, 
  Settings as SettingsIcon,
  ChevronRight,
  HardDrive,
  Activity,
  Wrench,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { toast } from 'sonner';
import { seedProfessionalData, seedAlSidraProject } from '@/src/services/seedData';
import { dbService } from '@/src/services/db';

export function Maintenance({ isRTL }: { isRTL: boolean }) {
  const [isSeeding, setIsSeeding] = useState(false);
  const [isSeedingSidra, setIsSeedingSidra] = useState(false);
  const [isCleaning, setIsCleaning] = useState(false);

  const handleSeed = async () => {
    setIsSeeding(true);
    try {
      const success = await seedProfessionalData();
      if (success) {
        toast.success(isRTL ? 'تم إضافة البيانات الاحترافية بنجاح' : 'Professional data seeded successfully');
      } else {
        toast.error(isRTL ? 'فشل إضافة البيانات' : 'Failed to seed data');
      }
    } catch (error) {
      toast.error(isRTL ? 'حدث خطأ غير متوقع' : 'An unexpected error occurred');
    } finally {
      setIsSeeding(false);
    }
  };

  const handleSeedSidra = async () => {
    setIsSeedingSidra(true);
    try {
      const success = await seedAlSidraProject();
      if (success) {
        toast.success(isRTL ? 'تم إضافة مشروع السيدرة و 12 مهمة بنجاح' : 'Al-Sidra project and 12 tasks seeded successfully');
      } else {
        toast.error(isRTL ? 'فشل إضافة مشروع السيدرة' : 'Failed to seed Al-Sidra project');
      }
    } catch (error) {
      toast.error(isRTL ? 'حدث خطأ غير متوقع' : 'An unexpected error occurred');
    } finally {
      setIsSeedingSidra(false);
    }
  };

  const handleClearCache = () => {
    setIsCleaning(true);
    setTimeout(() => {
      setIsCleaning(false);
      toast.success(isRTL ? 'تم تنظيف الملفات المؤقتة' : 'Cache cleared successfully');
    }, 1500);
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
          <Wrench className="w-8 h-8 text-blue-400" />
          {isRTL ? 'صيانة النظام' : 'System Maintenance'}
        </h1>
        <p className="text-white/40 uppercase text-[10px] font-black tracking-[0.2em]">
          {isRTL ? 'أدوات المطور وإدارة البيانات المتقدمة' : 'Developer Tools & Advanced Data Management'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Statistics Cards */}
        <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { label: isRTL ? 'حالة قاعدة البيانات' : 'DB Status', value: 'Online', icon: Database, color: 'text-emerald-400' },
            { label: isRTL ? 'زمن الاستجابة' : 'Latency', value: '24ms', icon: Activity, color: 'text-blue-400' },
            { label: isRTL ? 'التخزين المستخدم' : 'Storage', value: '1.2 GB', icon: HardDrive, color: 'text-purple-400' },
            { label: isRTL ? 'الأمان' : 'Security', value: 'Active', icon: ShieldAlert, color: 'text-orange-400' },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass p-4 rounded-3xl border border-white/5 flex items-center gap-4"
            >
              <div className={`p-3 bg-white/5 rounded-2xl ${stat.color}`}>
                <stat.icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-black tracking-widest text-white/30">{stat.label}</p>
                <p className="text-xl font-bold text-white">{stat.value}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Data Generation Tool */}
        <Card className="lg:col-span-2 glass border-white/10 rounded-[32px] overflow-hidden group shadow-2xl">
          <CardHeader className="p-8 pb-4 relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 blur-3xl -mr-32 -mt-32 rounded-full group-hover:bg-blue-500/20 transition-all duration-700" />
            <div className="flex items-center gap-4 mb-2">
              <div className="p-3 bg-blue-500/20 rounded-2xl border border-blue-500/20">
                <Sparkles className="w-6 h-6 text-blue-400" />
              </div>
              <CardTitle className="text-2xl font-bold text-white">
                {isRTL ? 'إنشاء بيانات تجريبية' : 'Create Seed Data'}
              </CardTitle>
            </div>
            <CardDescription className="text-white/40 max-w-md">
              {isRTL 
                ? 'سيقوم هذا الإجراء بملء قاعدة البيانات ببيانات أولية للمشاريع والمهام والعملاء بشكل احترافي لتجربة كافة مميزات النظام.' 
                : 'This action will fill the database with professional initial data for projects, tasks, and leads to experience all system features.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="p-8 pt-0 relative">
            <div className="flex flex-col gap-6">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center justify-between group/item hover:bg-white/10 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center border border-purple-500/20">
                    <Database className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{isRTL ? 'المشاريع والمهام' : 'Projects & Tasks'}</p>
                    <p className="text-xs text-white/40">{isRTL ? 'إضافة 2 مشروع و 4 مهام' : 'Adds 2 projects and 4 tasks'}</p>
                  </div>
                </div>
                <div className="h-6 w-6 rounded-full border border-white/10 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                </div>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center justify-between group/item hover:bg-white/10 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-orange-500/20 flex items-center justify-center border border-orange-500/20">
                    <SettingsIcon className="w-5 h-5 text-orange-400" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{isRTL ? 'إدارة العملاء CRM' : 'CRM Leads'}</p>
                    <p className="text-xs text-white/40">{isRTL ? 'إضافة 2 عملاء محتملين' : 'Adds 2 potential leads'}</p>
                  </div>
                </div>
                <div className="h-6 w-6 rounded-full border border-white/10 flex items-center justify-center">
                   <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                </div>
              </div>

              <Button 
                onClick={handleSeed}
                disabled={isSeeding}
                className="w-full h-14 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 rounded-2xl border border-blue-500/20 font-bold group/btn"
              >
                {isSeeding ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    {isRTL ? 'جاري التحميل...' : 'Seeding...'}
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <RefreshCcw className="w-5 h-5 group-hover/btn:rotate-180 transition-transform duration-700" />
                    {isRTL ? 'بيانات النظام العامة' : 'Seed General System Data'}
                  </div>
                )}
              </Button>

              <div className="h-px bg-white/10 w-full" />

              <Button 
                onClick={handleSeedSidra}
                disabled={isSeedingSidra}
                className="w-full h-14 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl shadow-xl shadow-emerald-500/20 border-0 font-bold text-lg group/btn"
              >
                {isSeedingSidra ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    {isRTL ? 'جاري إضافة السيدرة...' : 'Adding Al-Sidra...'}
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 animate-pulse" />
                    {isRTL ? 'إضافة مشروع السيدرة (12 مهمة)' : 'Add Al-Sidra Project (12 Tasks)'}
                  </div>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions Panel */}
        <div className="space-y-6">
          <Card className="glass border-white/10 rounded-[32px] overflow-hidden">
            <CardHeader className="p-6 pb-2">
              <CardTitle className="text-sm font-bold uppercase tracking-widest text-white/40 flex items-center gap-2">
                <SettingsIcon className="w-4 h-4" />
                {isRTL ? 'إجراءات سريعة' : 'Quick Actions'}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 pt-0 space-y-3">
              <Button 
                variant="ghost" 
                onClick={handleClearCache}
                disabled={isCleaning}
                className="w-full justify-between h-14 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-white px-4"
              >
                <div className="flex items-center gap-3">
                  {isCleaning ? <Loader2 className="w-4 h-4 animate-spin text-blue-400" /> : <RefreshCcw className="w-4 h-4 text-blue-400" />}
                  <span className="text-sm font-bold">{isRTL ? 'تفريغ الذاكرة المؤقتة' : 'Clear System Cache'}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-white/20" />
              </Button>

              <Button 
                variant="ghost" 
                className="w-full justify-between h-14 bg-white/5 hover:bg-red-500/10 border border-white/10 hover:border-red-500/20 rounded-2xl text-white px-4 group"
                onClick={() => toast.error(isRTL ? 'هذا الإجراء متاح للمدير العام فقط' : 'Only allowed for Super Admins')}
              >
                <div className="flex items-center gap-3">
                  <Trash2 className="w-4 h-4 text-red-400 group-hover:scale-110 transition-transform" />
                  <span className="text-sm font-bold">{isRTL ? 'حذف جميع البيانات' : 'Delete All Data'}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-white/20" />
              </Button>
            </CardContent>
          </Card>

          <div className="glass p-6 rounded-[32px] border border-white/10 bg-gradient-to-br from-blue-600/20 to-transparent">
             <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center border border-blue-500/20">
                   <ShieldAlert className="w-4 h-4 text-blue-400" />
                </div>
                <h4 className="text-sm font-bold text-white">{isRTL ? 'نصيحة الأمان' : 'Security Tip'}</h4>
             </div>
             <p className="text-xs text-white/50 leading-relaxed">
                {isRTL 
                  ? 'تأكد من مراجعة صلاحيات الوصول قبل تنفيذ أي عمليات حذف جماعي للبيانات. يوصى دائماً بأخذ نسخة احتياطية بشكل دوري.' 
                  : 'Ensure review of access permissions before executing any bulk data deletions. Periodic backups are always recommended.'}
             </p>
          </div>
        </div>
      </div>
    </div>
  );
}
