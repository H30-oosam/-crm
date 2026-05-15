import { dbService } from './db';
import { db } from '@/src/lib/firebase';
import { collection, getDocs, limit, query } from 'firebase/firestore';

export async function seedInitialData() {
  // Check if data already exists to avoid duplication
  const projectsSnap = await getDocs(query(collection(db, 'projects'), limit(1)));
  if (!projectsSnap.empty) {
    console.log('Database already has data. Skipping seed.');
    return;
  }

  console.log('Seeding initial data...');

  // 1. Projects
  const project1Id = await dbService.add('projects', {
    name: 'Redesigning Platform',
    description: 'Modernizing the user interface and experience for the main dashboard.',
    status: 'active',
    managerId: 'system',
    completionRate: 75,
    startDate: new Date().toISOString(),
    endDate: '2026-06-15',
    departmentIds: ['design', 'frontend']
  });

  const project2Id = await dbService.add('projects', {
    name: 'HR Automation',
    description: 'Automating the payroll and attendance tracking system.',
    status: 'planning',
    managerId: 'system',
    completionRate: 20,
    startDate: new Date().toISOString(),
    endDate: '2026-08-01',
    departmentIds: ['hr', 'backend']
  });

  // 2. Tasks
  if (project1Id) {
    await dbService.add('tasks', {
      title: 'Design high-fidelity mockups',
      description: 'Create the new frosted glass theme mockups for all pages.',
      projectId: project1Id,
      assigneeId: 'system',
      priority: 'high',
      status: 'in_progress',
      dueDate: '2026-05-20',
      completionRate: 60,
      subtasks: [{ title: 'Dashboard', completed: true }, { title: 'Projects', completed: false }]
    });
  }

  // 3. Leads
  await dbService.add('leads', {
    name: 'Global Tech Solutions',
    email: 'contact@globaltech.com',
    phone: '+971 50 123 4567',
    source: 'Website',
    status: 'new',
    pipelineStage: 'Qualified',
    value: '$12,000',
    notes: 'Interested in HR automation module.'
  });

  console.log('Seed completed successfully!');
}
