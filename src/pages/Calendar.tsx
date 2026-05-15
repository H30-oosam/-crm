import { useState } from 'react';
import { motion } from 'motion/react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  MoreVertical
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { addDays, format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, isSameMonth, isSameDay } from 'date-fns';
import { ar } from 'date-fns/locale';

import { useFirestoreCollection } from '@/src/hooks/useFirestore';
import { Task, Project } from '@/src/types';

export function CalendarPage({ isRTL }: { isRTL: boolean }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const { data: tasks } = useFirestoreCollection<Task>('tasks');
  const { data: projects } = useFirestoreCollection<Project>('projects');
  
  const events = [
    ...tasks.map(t => ({
      title: t.title,
      date: new Date(t.dueDate),
      type: 'deadline'
    })),
    ...projects.map(p => ({
      title: `${isRTL ? 'انتهاء مشروع' : 'Project End'}: ${p.name}`,
      date: new Date(p.endDate),
      type: 'deadline'
    }))
  ];

  const renderHeader = () => {
    return (
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white underline decoration-blue-500/30 decoration-4 underline-offset-8">
            {isRTL ? format(currentDate, 'MMMM yyyy', { locale: ar }) : format(currentDate, 'MMMM yyyy')}
          </h1>
          <p className="text-white/40 mt-3 uppercase text-[10px] tracking-widest font-bold">{isRTL ? 'إدارة المواعيد والمهام الزمنية' : 'Manage your schedule and time-bound tasks'}</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex glass rounded-2xl p-1 border-white/10 shadow-xl">
            <Button variant="ghost" size="icon" className="text-white/50 hover:text-white glass-hover rounded-xl" onClick={() => setCurrentDate(addDays(currentDate, -30))}>
              {isRTL ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
            </Button>
            <Button variant="ghost" size="sm" className="font-bold px-4 text-white hover:text-white glass-hover rounded-xl" onClick={() => setCurrentDate(new Date())}>
              {isRTL ? 'اليوم' : 'Today'}
            </Button>
            <Button variant="ghost" size="icon" className="text-white/50 hover:text-white glass-hover rounded-xl" onClick={() => setCurrentDate(addDays(currentDate, 30))}>
              {isRTL ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
            </Button>
          </div>
          <Button className="gap-2 h-11 px-6 bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-lg shadow-blue-500/20 border-0">
            <Plus className="w-5 h-5" />
            {isRTL ? 'إضافة حدث' : 'New Event'}
          </Button>
        </div>
      </div>
    );
  };

  const renderDays = () => {
    const days = isRTL 
      ? ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
      : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    return (
      <div className="grid grid-cols-7 mb-2 bg-white/5 rounded-2xl py-3 border border-white/5">
        {days.map((day, idx) => (
          <div key={idx} className="text-center font-bold text-[10px] text-white/30 uppercase tracking-widest">
            {day}
          </div>
        ))}
      </div>
    );
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const rows = [];
    let days = [];
    let day = startDate;

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        const formattedDate = format(day, 'd');
        const cloneDay = day;
        const isCurrentMonth = isSameMonth(day, monthStart);
        const isToday = isSameDay(day, new Date());
        
        const dayEvents = events.filter(e => isSameDay(e.date, cloneDay));

        days.push(
          <div 
            key={day.toString()}
            className={cn(
              "h-32 border-r border-b border-white/5 p-2 relative group hover:bg-white/[0.04] transition-colors bg-transparent",
              !isCurrentMonth && "opacity-20",
              isToday && "bg-blue-500/5"
            )}
          >
            <div className="flex justify-between items-start">
              <span className={cn(
                "text-xs font-bold w-7 h-7 flex items-center justify-center rounded-lg transition-all duration-300",
                isToday ? "bg-blue-500 text-white shadow-lg shadow-blue-500/40" : "text-white/60 group-hover:text-white"
              )}>
                {formattedDate}
              </span>
            </div>
            <div className="mt-2 space-y-1">
              {dayEvents.map((event, idx) => (
                <div 
                  key={idx} 
                  className={cn(
                    "text-[9px] p-1.5 rounded-lg border-l-2 truncate font-bold uppercase tracking-tighter",
                    event.type === 'meeting' ? "bg-blue-500/20 text-blue-300 border-blue-500" : "bg-red-500/20 text-red-300 border-red-500"
                  )}
                >
                  {event.title}
                </div>
              ))}
            </div>
          </div>
        );
        day = addDays(day, 1);
      }
      rows.push(
        <div className="grid grid-cols-7" key={day.toString()}>
          {days}
        </div>
      );
      days = [];
    }

    return (
      <div className="glass rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
        <div className="border-t border-l border-white/5">
          {rows}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {renderHeader()}
      {renderDays()}
      {renderCells()}
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-8">
        <div className="lg:col-span-2 glass rounded-3xl p-6 border border-white/10">
          <div className="mb-6">
            <h2 className="text-sm font-bold text-white">{isRTL ? 'الأحداث القادمة' : 'Upcoming Events'}</h2>
            <p className="text-[10px] text-white/40 mt-1 uppercase tracking-wider">سجل المواعيد القريبة</p>
          </div>
          <div className="space-y-3">
            {events.map((e, idx) => (
              <div key={idx} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl hover:bg-white/10 transition-colors cursor-pointer group border border-white/5">
                <div className="flex items-center gap-4">
                  <div className={cn("p-2.5 rounded-xl border border-white/10", e.type === 'meeting' ? "bg-blue-500/20 text-blue-400" : "bg-red-500/20 text-red-400")}>
                    <CalendarIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white group-hover:text-blue-400 transition-colors">{e.title}</h4>
                    <p className="text-[10px] text-white/40 flex items-center gap-2 mt-1 font-bold uppercase tracking-wider">
                      <Clock className="w-3 h-3" />
                      {e.time || '12:00 PM'} • {format(e.date, 'MMM d, yyyy')}
                    </p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity text-white/30 rounded-lg glass-hover">
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>

        <div className="stat-card p-6 bg-slate-900 overflow-hidden relative shadow-2xl flex flex-col justify-between min-h-[300px]">
          <div className="absolute top-0 right-0 w-40 h-40 bg-blue-500/20 blur-3xl -mr-20 -mt-20 rounded-full" />
          <div className="relative z-10">
            <h2 className="text-sm font-bold text-white mb-6 underline decoration-blue-500/50 decoration-2 underline-offset-4">{isRTL ? 'ملاحظة سريعة' : 'Quick Note'}</h2>
            <p className="text-white/60 text-sm italic leading-relaxed font-medium">
              {isRTL ? '"تنظيم العمل هو نصف النجاح. تأكد من مراجعة مواعيدك يومياً لضمان سير المشاريع بدقة."' : '"Organizing work is half the success. Make sure to review your appointments daily to ensure projects run accurately."'}
            </p>
          </div>
          <div className="pt-8 border-t border-white/5 relative z-10">
            <Button className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold h-12 rounded-xl shadow-lg shadow-blue-500/20 border-0 transition-all duration-300">
              {isRTL ? 'إضافة تنبيه' : 'Add Reminder'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
