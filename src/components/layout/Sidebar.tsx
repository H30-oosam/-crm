import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Briefcase, 
  Users, 
  CheckSquare, 
  UsersRound, 
  Calendar as CalendarIcon, 
  FileText, 
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
  Wrench
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '@/src/context/AuthContext';
import { NavItem } from '@/src/types';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const navItems: (NavItem & { titleAR: string })[] = [
  { title: 'Dashboard', titleAR: 'لوحة التحكم', href: '/dashboard', icon: LayoutDashboard },
  { title: 'Projects', titleAR: 'المشاريع', href: '/projects', icon: Briefcase },
  { title: 'Employees', titleAR: 'الموظفين', href: '/employees', icon: Users, roles: ['super_admin', 'hr'] },
  { title: 'Tasks', titleAR: 'المهام', href: '/tasks', icon: CheckSquare },
  { title: 'CRM', titleAR: 'العملاء', href: '/crm', icon: UsersRound },
  { title: 'Calendar', titleAR: 'التقويم', href: '/calendar', icon: CalendarIcon },
  { title: 'Contracts', titleAR: 'العقود', href: '/contracts', icon: FileText, roles: ['super_admin', 'hr'] },
  { title: 'Settings', titleAR: 'الإعدادات', href: '/settings', icon: Settings },
  { title: 'Maintenance', titleAR: 'صيانة النظام', href: '/maintenance', icon: Wrench, roles: ['super_admin'] },
];

export function Sidebar({ isRTL = false }: { isRTL?: boolean }) {
  const [collapsed, setCollapsed] = useState(false);
  const { user, signOut } = useAuth();
  const location = useLocation();

  const filteredNavItems = navItems.filter(item => 
    !item.roles || (user && item.roles.includes(user.role))
  );

  return (
    <motion.div 
      initial={false}
      animate={{ width: collapsed ? 80 : 280 }}
      className={cn(
        "h-full glass rounded-3xl flex flex-col transition-all duration-300 relative z-20 overflow-hidden shadow-2xl",
        isRTL ? "ml-4" : "mr-4"
      )}
    >
      <div className="p-6 flex items-center justify-between border-b border-white/10">
        {!collapsed && (
          <motion.h1 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }}
            className="text-2xl font-bold bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent"
          >
            REHAB
          </motion.h1>
        )}
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => setCollapsed(!collapsed)}
          className="hover:bg-accent"
        >
          {isRTL ? (collapsed ? <ChevronLeft /> : <ChevronRight />) : (collapsed ? <ChevronRight /> : <ChevronLeft />)}
        </Button>
      </div>

      <div className="flex-1 px-4 py-4 space-y-2 overflow-y-auto">
        {filteredNavItems.map((item) => (
          <Link key={item.href} to={item.href}>
            <span className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group relative",
              location.pathname === item.href 
                ? "active-nav shadow-lg shadow-blue-500/20" 
                : "text-white/70 hover:bg-white/10 hover:text-white"
            )}>
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && (
                <motion.span 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="font-medium whitespace-nowrap"
                >
                  {isRTL ? item.titleAR : item.title}
                </motion.span>
              )}
              {collapsed && (
                <div className={cn(
                  "absolute invisible group-hover:visible bg-popover text-popover-foreground px-2 py-1 rounded text-xs shadow-lg z-50 whitespace-nowrap",
                  isRTL ? "right-14" : "left-14"
                )}>
                  {isRTL ? item.titleAR : item.title}
                </div>
              )}
            </span>
          </Link>
        ))}
      </div>

      <div className="p-4 border-t border-white/10">
        <div className={cn("glass p-3 rounded-2xl flex items-center gap-3", collapsed ? "justify-center" : "")}>
          <Avatar className="w-9 h-9 border border-white/10">
            <AvatarImage src={user?.avatarUrl} />
            <AvatarFallback className="bg-white/10 text-white">{user?.name?.charAt(0)}</AvatarFallback>
          </Avatar>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold truncate text-white">{user?.name}</p>
              <p className="text-[10px] text-white/50 truncate uppercase tracking-wider">{user?.role?.replace('_', ' ')}</p>
            </div>
          )}
        </div>
        <Button 
          variant="ghost" 
          className={cn("w-full mt-4 justify-start text-destructive hover:text-destructive hover:bg-destructive/10", collapsed ? "px-0 justify-center" : "")}
          onClick={() => signOut()}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!collapsed && <span className={cn(isRTL ? "mr-3" : "ml-3", "font-medium")}>{isRTL ? 'تسجيل الخروج' : 'Sign Out'}</span>}
        </Button>
      </div>
    </motion.div>
  );
}
