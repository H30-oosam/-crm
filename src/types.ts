import { LucideIcon } from 'lucide-react';

export type UserRole = 'super_admin' | 'hr' | 'project_manager' | 'team_leader' | 'employee';

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  role: UserRole;
  nationalId?: string;
  salary?: number;
  departmentId?: string;
  projectId?: string;
  position?: string;
  managerId?: string;
  leaveBalance?: number;
  phoneNumber?: string;
  createdAt: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  managerId: string;
  status: 'planning' | 'active' | 'on-hold' | 'completed';
  startDate: string;
  endDate: string;
  completionRate: number;
  departmentIds: string[];
}

export interface Task {
  id: string;
  title: string;
  description: string;
  projectId: string;
  assigneeId: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'todo' | 'in_progress' | 'review' | 'done';
  dueDate: string;
  completionRate: number;
  subtasks: { id: string; title: string; completed: boolean }[];
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  source: string;
  status: 'new' | 'contacted' | 'qualified' | 'lost' | 'converted';
  pipelineStage: string;
  assigneeId: string;
  projectId: string;
  notes: string;
}

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  roles?: UserRole[];
}
