import { dbService } from './db';

const sampleProjects = [
  {
    name: 'تطوير منتجع الواجهة البحرية الحديثة',
    description: 'مشروع سكني وتجاري فاخر يمتد على مساحة 50 ألف متر مربع بتصاميم عصرية مستدامة.',
    status: 'active',
    managerId: 'system',
    completionRate: 35,
    startDate: new Date().toISOString(),
    endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
    departmentIds: ['eng', 'arch']
  },
  {
    name: 'تطبيق الخدمات اللوجستية الذكي',
    description: 'تطوير منصة متكاملة لإدارة الأسطول وتتبع الشحنات في الوقت الفعلي باستخدام الذكاء الاصطناعي.',
    status: 'planning',
    managerId: 'system',
    completionRate: 10,
    startDate: new Date().toISOString(),
    endDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString(),
    departmentIds: ['it', 'ops']
  }
];

const sampleLeads = [
  {
    name: 'محمد العبدالله',
    email: 'm.abdullah@example.com',
    phone: '+966 50 123 4567',
    status: 'hot',
    pipelineStage: 'Qualified',
    notes: 'مستثمر مهتم بالمشاريع العقارية الكبرى في دبي والرياض.',
    projectId: ''
  },
  {
    name: 'شركة الفطيم - مدير المشتريات',
    email: 'procurement@alfuttaim.com',
    phone: '+971 4 999 8888',
    status: 'new',
    pipelineStage: 'New',
    notes: 'استفسار أولي حول توريد خدمات الاستشارات الهندسية.',
    projectId: ''
  }
];

const sampleTasks = (projectId: string) => [
  {
    title: 'مراجعة المخططات الإنشائية',
    description: 'التأكد من مطابقة المخططات الإنشائية مع معايير السلامة العالمية وتوصيات مهندس التربة.',
    status: 'in_progress',
    priority: 'urgent',
    assigneeId: 'system',
    projectId: projectId,
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    completionRate: 60,
    subtasks: [
      { id: 'st1', title: 'فحص ميكانيكا التربة', completed: true },
      { id: 'st2', title: 'مراجعة الأحمال الإنشائية', completed: false }
    ]
  },
  {
    title: 'اجتماع تحديد المتطلبات الأولية',
    description: 'عقد جلسة عصف ذهني مع العميل لتحديد الوظائف الأساسية للتطبيق والواجهات المفضلة.',
    status: 'todo',
    priority: 'high',
    assigneeId: 'system',
    projectId: projectId,
    dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    completionRate: 0,
    subtasks: []
  }
];

export async function seedProfessionalData() {
  try {
    const projectIds = await Promise.all(
      sampleProjects.map(p => dbService.add('projects', p))
    );

    await Promise.all(
      sampleLeads.map(l => dbService.add('leads', l))
    );

    if (projectIds[0]) {
      await Promise.all(
        sampleTasks(projectIds[0]).map(t => dbService.add('tasks', t))
      );
    }
    
    return true;
  } catch (error) {
    console.error('Seeding failed:', error);
    return false;
  }
}

export async function seedAlSidraProject() {
  try {
    const projectId = await dbService.add('projects', {
      name: 'مشروع السيدرة العقاري',
      description: 'مشروع سكني متكامل يضم وحدات فاخرة مع مرافق ترفيهية وخدمات ذكية.',
      status: 'active',
      managerId: 'system',
      completionRate: 0,
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 500 * 24 * 60 * 60 * 1000).toISOString(),
      departmentIds: ['eng', 'arch', 'ops']
    });

    if (projectId) {
      const sidraTasks = [
        { title: 'إعداد المخططات المعمارية التفصيلية', status: 'done', priority: 'high', completionRate: 100, subtasks: [] },
        { title: 'الحصول على تراخيص الدفاع المدني والبلدية', status: 'in_progress', priority: 'urgent', completionRate: 60, subtasks: [] },
        { title: 'تجهيز الموقع وبدء أعمال تسوية التربة', status: 'todo', priority: 'high', completionRate: 0, subtasks: [] },
        { title: 'بدء أعمال الحفر والأساسات الإنشائية', status: 'todo', priority: 'medium', completionRate: 0, subtasks: [] },
        { title: 'صب القواعد الأرضية والميد الخرسانية', status: 'todo', priority: 'medium', completionRate: 0, subtasks: [] },
        { title: 'تأسيس شبكة الصرف الصحي والكهرباء', status: 'todo', priority: 'medium', completionRate: 0, subtasks: [] },
        { title: 'بناء الهيكل الإنشائي (الأعمدة والأسقف)', status: 'todo', priority: 'medium', completionRate: 0, subtasks: [] },
        { title: 'أعمال اللياسة والتشطيبات الخارجية والواجهات', status: 'todo', priority: 'low', completionRate: 0, subtasks: [] },
        { title: 'تركيب أنظمة العزل الحراري والمائي', status: 'todo', priority: 'medium', completionRate: 0, subtasks: [] },
        { title: 'التشطيبات الداخلية (سيراميك، دهانات، أسقف مستعارة)', status: 'todo', priority: 'low', completionRate: 0, subtasks: [] },
        { title: 'تنسيق المناظر الطبيعية والحدائق الخارجية', status: 'todo', priority: 'low', completionRate: 0, subtasks: [] },
        { title: 'الفحص النهائي وتسليم المشروع للعميل', status: 'todo', priority: 'urgent', completionRate: 0, subtasks: [] },
      ].map(t => ({
        ...t,
        description: `مهمة ${t.title} لمشروع السيدرة`,
        assigneeId: 'system',
        projectId: projectId,
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      }));

      await Promise.all(sidraTasks.map(t => dbService.add('tasks', t)));
    }
    return true;
  } catch (error) {
    console.error('Al-Sidra seeding failed:', error);
    return false;
  }
}
