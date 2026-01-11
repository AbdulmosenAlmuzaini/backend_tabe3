
import { Company, Service, Employee, GovernmentPlatform, Task } from '../types';

export const INITIAL_SERVICES_MOCK: Service[] = [
  {
    id: '1',
    name: 'السجل التجاري',
    category: 'وزارة التجارة',
    startDate: '2023-01-01',
    endDate: '2024-01-01',
    document: { name: 'cr_license.pdf', type: 'application/pdf', url: '#', dateAdded: '2023-01-01' },
    items: [
      {
        id: '1-1',
        name: 'اشتراك الغرفة التجارية',
        startDate: '2023-01-01',
        endDate: '2024-01-01', // Expired
        status: 'expired',
        document: { name: 'chamber_cert.pdf', type: 'application/pdf', url: '#', dateAdded: '2023-01-01' }
      }
    ]
  },
  {
    id: '2',
    name: 'منصة قوى',
    category: 'الموارد البشرية',
    startDate: '2023-01-01',
    endDate: '2025-01-01',
    items: [
      {
        id: '2-1',
        name: 'رخصة العمل - محمد علي',
        startDate: '2023-11-01',
        endDate: '2024-11-01', // Active
        status: 'active',
      }
    ]
  }
];

export const INITIAL_EMPLOYEES_MOCK: Employee[] = [
  {
    id: 'e1',
    name: 'محمد علي',
    jobTitle: 'محاسب',
    nationality: 'مصر',
    documents: [
      {
        id: 'd1',
        name: 'إقامة',
        type: 'iqama',
        number: '2345678901',
        startDate: '2023-01-01',
        endDate: '2025-01-01',
      },
      {
        id: 'd2',
        name: 'جواز سفر',
        type: 'passport',
        number: 'A12345678',
        startDate: '2020-01-01',
        endDate: '2027-01-01',
      }
    ]
  },
  {
    id: 'e2',
    name: 'عبدالله احمد',
    jobTitle: 'مشرف مبيعات',
    nationality: 'اليمن',
    documents: [
      {
        id: 'd3',
        name: 'عقد عمل',
        type: 'contract',
        startDate: '2023-06-01',
        endDate: '2024-06-01', // Expiring soon or expired
      }
    ]
  }
];

export const INITIAL_COMPANIES: Company[] = [
  {
    id: 'c1',
    name: 'مؤسسة الحلول المتقدمة',
    ownerName: 'أحمد صالح',
    mobileNumber: '0505123456',
    email: 'ahmed@example.com',
    username: 'ahmed',
    password: '123',
    services: INITIAL_SERVICES_MOCK,
    employees: INITIAL_EMPLOYEES_MOCK,
    appointments: []
  },
  {
    id: 'c2',
    name: 'بقالة الخير',
    ownerName: 'سعيد محمد',
    mobileNumber: '0559876543',
    email: 'saeed@example.com',
    username: 'saeed',
    password: '123',
    services: [],
    employees: [],
    appointments: []
  }
];

export const INITIAL_GOV_PLATFORMS: GovernmentPlatform[] = [
  { id: '1', name: 'منصة أبشر', url: 'https://www.absher.sa', description: 'خدمات الأفراد والأعمال للجوازات والمرور' },
  { id: '2', name: 'منصة قوى', url: 'https://qiwa.sa', description: 'منصة موحدة لخدمات القوى العاملة' },
  { id: '3', name: 'منصة مقيم', url: 'https://muqeem.sa', description: 'ربط المنشآت إلكترونياً بالمديرية العامة للجوازات' },
  { id: '4', name: 'منصة مدد', url: 'https://mudad.com.sa', description: 'نظام حماية الأجور وإدارة الرواتب' },
  { id: '5', name: 'وزارة التجارة', url: 'https://mc.gov.sa', description: 'خدمات السجلات التجارية والشركات' },
  { id: '6', name: 'منصة بلدي', url: 'https://balady.gov.sa', description: 'الخدمات البلدية والرخص الإنشائية والتجارية' },
];

export const INITIAL_TASKS_MOCK: Task[] = [
  {
    id: 't1',
    title: 'تجديد السجل التجاري',
    description: 'يجب متابعة تجديد السجل قبل نهاية الشهر',
    dueDate: '2024-05-30',
    priority: 'high',
    status: 'pending',
    companyId: 'c1'
  },
  {
    id: 't2',
    title: 'مراجعة عقود الموظفين',
    description: 'التأكد من توقيع جميع الموظفين الجدد للعقود',
    dueDate: '2024-06-15',
    priority: 'medium',
    status: 'pending'
  }
];

export const INITIAL_NATIONALITIES: string[] = [
  "المملكة العربية السعودية",
  "مصر",
  "اليمن",
  "الهند",
  "باكستان",
  "الفلبين",
  "السودان",
  "الأردن",
  "سوريا",
  "لبنان",
  "بنغلاديش"
];

export const INITIAL_CATEGORIES: string[] = [
  "وزارة التجارة",
  "الموارد البشرية",
  "البلدية",
  "الجوازات",
  "هيئة الزكاة والضريبة",
  "أخرى"
];

export const INITIAL_ACTIVITIES: string[] = [
  "مقاولات",
  "تجارة جملة وتجزئة",
  "مطاعم وكافيهات",
  "خدمات لوجستية",
  "تقنية معلومات",
  "صيانة وتشغيل"
];

export const INITIAL_AUTHORITIES: string[] = [
  "وزارة التجارة",
  "وزارة الموارد البشرية",
  "وزارة الشؤون البلدية والقروية",
  "هيئة الزكاة والضريبة والجمارك",
  "الدفاع المدني",
  "المرور",
  "أخرى"
];
