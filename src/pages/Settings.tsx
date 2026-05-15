import { useState } from 'react';
import { motion } from 'motion/react';
import { 
  User, 
  Bell, 
  Shield, 
  Globe, 
  Moon, 
  Palette,
  Cloud,
  CheckCircle2,
  Database,
  Loader2
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/src/context/AuthContext';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { seedInitialData } from '@/src/services/seedService';
import { toast } from 'sonner';

export function SettingsPage({ isRTL }: { isRTL: boolean }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState(true);
  const [marketing, setMarketing] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedInitialData();
      toast.success(isRTL ? 'تم إنشاء البيانات التجريبية بنجاح' : 'Mock data generated successfully');
    } catch (e) {
      toast.error(isRTL ? 'فشل إنشاء البيانات' : 'Failed to generate data');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">{isRTL ? 'الإعدادات' : 'Settings'}</h1>
        <p className="text-white/40 mt-1 uppercase text-xs tracking-widest font-bold font-mono">{isRTL ? 'إدارة حسابك وتفضيلات النظام' : 'Manage your account and system preferences'}</p>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="glass p-1 h-12 shadow-sm border-white/10 gap-2 mb-8">
          <TabsTrigger value="profile" className="px-6 gap-2 text-white/70 data-[state=active]:bg-white/10 data-[state=active]:text-white transition-all">
            <User className="w-4 h-4" />
            {isRTL ? 'الملف الشخصي' : 'Profile'}
          </TabsTrigger>
          <TabsTrigger value="notifications" className="px-6 gap-2 text-white/70 data-[state=active]:bg-white/10 data-[state=active]:text-white transition-all">
            <Bell className="w-4 h-4" />
            {isRTL ? 'التنبيهات' : 'Notifications'}
          </TabsTrigger>
          <TabsTrigger value="security" className="px-6 gap-2 text-white/70 data-[state=active]:bg-white/10 data-[state=active]:text-white transition-all">
            <Shield className="w-4 h-4" />
            {isRTL ? 'الأمان' : 'Security'}
          </TabsTrigger>
          <TabsTrigger value="system" className="px-6 gap-2 text-white/70 data-[state=active]:bg-white/10 data-[state=active]:text-white transition-all">
            <Database className="w-4 h-4" />
            {isRTL ? 'النظام' : 'System'}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          <Card className="glass border-white/10 overflow-hidden">
            <div className="h-32 bg-gradient-to-r from-blue-600/40 to-indigo-600/40" />
            <CardContent className="pt-0 pb-8 px-8 relative">
              <div className="flex flex-col md:flex-row items-end gap-6 -mt-12 mb-8">
                <Avatar className="w-24 h-24 border-4 border-slate-900 shadow-xl">
                  <AvatarImage src={user?.avatarUrl} />
                  <AvatarFallback className="text-2xl bg-white/10 text-white">{user?.name[0]}</AvatarFallback>
                </Avatar>
                <div className="flex-1 pb-2">
                  <h3 className="text-2xl font-black text-white">{user?.name}</h3>
                  <p className="text-white/40 font-bold uppercase tracking-widest text-[10px]">{user?.role?.replace('_', ' ')}</p>
                </div>
                <Button className="mb-2 h-11 px-6 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-xl">
                  {isRTL ? 'تعديل الصورة' : 'Change Avatar'}
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-black text-white/30 tracking-widest">{isRTL ? 'الاسم الكامل' : 'Full Name'}</Label>
                    <Input defaultValue={user?.name} className="h-12 bg-white/5 border-white/10 text-white rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-black text-white/30 tracking-widest">{isRTL ? 'البريد الإلكتروني' : 'Email Address'}</Label>
                    <Input defaultValue={user?.email} className="h-12 bg-white/5 border-white/10 text-white/40 rounded-xl" disabled />
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-black text-white/30 tracking-widest">{isRTL ? 'رقم الهاتف' : 'Phone Number'}</Label>
                    <Input defaultValue={user?.phoneNumber || '+20 123 456 789'} className="h-12 bg-white/5 border-white/10 text-white rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-black text-white/30 tracking-widest">{isRTL ? 'الموقع' : 'Location'}</Label>
                    <Input defaultValue="Cairo, Egypt" className="h-12 bg-white/5 border-white/10 text-white rounded-xl" />
                  </div>
                </div>
              </div>

              <div className="mt-10 pt-10 border-t border-white/5 flex items-center justify-between">
                <p className="text-[10px] text-white/20 font-bold uppercase tracking-widest">
                  {isRTL ? 'آخر تحديث: منذ يومين' : 'Last updated: 2 days ago'}
                </p>
                <Button className="h-12 px-10 gap-2 bg-blue-600 hover:bg-blue-500 text-white border-0 shadow-lg shadow-blue-500/20 rounded-xl font-bold">
                  <CheckCircle2 className="w-5 h-5" />
                  {isRTL ? 'حفظ التغييرات' : 'Save Changes'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card className="glass border-white/10">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-white">{isRTL ? 'تفضيلات التنبيهات' : 'Notification Preferences'}</CardTitle>
              <CardDescription className="text-white/40">{isRTL ? 'اختر كيف تود استلام تنبيهات النظام' : 'Choose how you want to receive system alerts'}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 pt-4">
              <div className="flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-2xl">
                 <div className="space-y-1">
                   <h4 className="font-bold text-white/90">{isRTL ? 'تنبيهات البريد' : 'Email Notifications'}</h4>
                   <p className="text-[10px] text-white/30 uppercase font-bold tracking-tight">{isRTL ? 'استلام تحديثات المشاريع عبر البريد' : 'Receive project updates via email'}</p>
                 </div>
                 <Switch checked={notifications} onCheckedChange={setNotifications} className="data-[state=checked]:bg-blue-500" />
              </div>
              <div className="flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-2xl">
                 <div className="space-y-1">
                   <h4 className="font-bold text-white/90">{isRTL ? 'تنبيهات واتساب' : 'WhatsApp Alerts'}</h4>
                   <p className="text-[10px] text-white/30 uppercase font-bold tracking-tight">{isRTL ? 'استلام تنبيهات مباشرة عبر واتس اب' : 'Receive direct alerts via WhatsApp API'}</p>
                 </div>
                 <Switch checked={marketing} onCheckedChange={setMarketing} className="data-[state=checked]:bg-blue-500" />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="security">
          <Card className="glass border-white/10">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-white">{isRTL ? 'أمن الحساب' : 'Account Security'}</CardTitle>
              <CardDescription className="text-white/40">{isRTL ? 'إدارة كلمة المرور ووسائل التحقق' : 'Manage password and verification methods'}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8 pt-4">
               <div className="p-6 bg-blue-500/10 border border-blue-500/20 rounded-3xl flex items-center gap-6">
                 <div className="p-4 bg-blue-600 rounded-2xl shadow-lg shadow-blue-600/30">
                    <Shield className="w-8 h-8 text-white" />
                 </div>
                 <div className="flex-1">
                    <h4 className="text-lg font-bold text-white">{isRTL ? 'المصادقة الثنائية (2FA)' : 'Two-Factor Authentication'}</h4>
                    <p className="text-xs text-white/40 max-w-md mt-1">{isRTL ? 'قم بإضافة طبقة حماية إضافية لحسابك من خلال ربط هاتفك.' : 'Add an extra layer of protection to your account by linking your phone.'}</p>
                 </div>
                 <Button className="bg-blue-600 hover:bg-blue-500 rounded-xl">{isRTL ? 'تفعيل' : 'Enable'}</Button>
               </div>
               
               <div className="space-y-4">
                 <h4 className="text-[10px] font-black text-white/20 uppercase tracking-widest">{isRTL ? 'تغيير كلمة المرور' : 'Change Password'}</h4>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <Input type="password" placeholder={isRTL ? 'كلمة المرور الحالية' : 'Current Password'} className="h-12 bg-white/5 border-white/10 text-white rounded-xl" />
                   <Input type="password" placeholder={isRTL ? 'كلمة المرور الجديدة' : 'New Password'} className="h-12 bg-white/5 border-white/10 text-white rounded-xl" />
                 </div>
                 <Button variant="ghost" className="h-12 px-10 glass glass-hover text-white rounded-xl">{isRTL ? 'تحديث كلمة المرور' : 'Update Password'}</Button>
               </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="system">
          <Card className="glass border-white/10">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-white">{isRTL ? 'صيانة النظام' : 'System Maintenance'}</CardTitle>
              <CardDescription className="text-white/40">{isRTL ? 'أدوات المطور وإدارة البيانات' : 'Developer tools and data management'}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8 pt-4">
               <div className="p-6 bg-amber-500/10 border border-amber-500/20 rounded-3xl flex items-center gap-6">
                 <div className="p-4 bg-amber-600 rounded-2xl shadow-lg shadow-amber-600/30">
                    <Database className="w-8 h-8 text-white" />
                 </div>
                 <div className="flex-1">
                    <h4 className="text-lg font-bold text-white">{isRTL ? 'إنشاء بيانات تجريبية' : 'Seed Mock Data'}</h4>
                    <p className="text-sm text-white/40 max-w-md mt-1">{isRTL ? 'سيقوم هذا الإجراء بملء قاعدة البيانات ببيانات أولية للمشاريع والمهام.' : 'This action will populate the database with initial projects, tasks, and leads.'}</p>
                 </div>
                 <Button 
                   onClick={handleSeed}
                   disabled={seeding}
                   className="bg-amber-600 hover:bg-amber-500 rounded-xl min-w-[120px]"
                 >
                   {seeding ? <Loader2 className="w-4 h-4 animate-spin" /> : (isRTL ? 'ابدأ الإنشاء' : 'Start Seed')}
                 </Button>
               </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
