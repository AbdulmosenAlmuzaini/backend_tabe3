
import { Company, Service, Employee, GovernmentPlatform, Task } from '../types';

export const INITIAL_SERVICES_MOCK: Service[] = [];

export const INITIAL_EMPLOYEES_MOCK: Employee[] = [];

export const INITIAL_COMPANIES: Company[] = [];

export const INITIAL_GOV_PLATFORMS: GovernmentPlatform[] = [
  { id: '1', name: 'منصة أبشر', url: 'https://www.absher.sa', description: 'خدمات الأفراد والأعمال للجوازات والمرور' },
  { id: '2', name: 'منصة قوى', url: 'https://qiwa.sa', description: 'منصة موحدة لخدمات القوى العاملة' },
  { id: '3', name: 'منصة مقيم', url: 'https://muqeem.sa', description: 'ربط المنشآت إلكترونياً بالمديرية العامة للجوازات' },
  { id: '4', name: 'منصة مدد', url: 'https://mudad.com.sa', description: 'نظام حماية الأجور وإدارة الرواتب' },
  { id: '5', name: 'وزارة التجارة', url: 'https://mc.gov.sa', description: 'خدمات السجلات التجارية والشركات' },
  { id: '6', name: 'منصة بلدي', url: 'https://balady.gov.sa', description: 'الخدمات البلدية والرخص الإنشائية والتجارية' },
];

export const INITIAL_TASKS_MOCK: Task[] = [];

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
