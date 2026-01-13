
import React, { useState, useMemo, useEffect } from 'react';
// Added ChevronDown and Clock to the lucide-react imports
import { LayoutDashboard, Plus, Search, Bell, AlertTriangle, Briefcase, FileCheck, CalendarClock, Loader2, Sparkles, Building2, ImagePlus, LayoutGrid, List, Users, LogOut, ArrowRight, ArrowLeft, UserPlus, Phone, User as UserIcon, Lock, ChevronLeft, ChevronDown, Building, Settings, CreditCard, FileBadge, Globe, Link as LinkIcon, AlertCircle, Mail, Languages, Calendar, Database, Flag, CircleDollarSign, Tag, Layers, X, ListTodo, Fingerprint, Heart, MapPin, ShieldAlert, Scale, Clock, Landmark, FileText } from 'lucide-react';
import { Service, SubItem, Company, UserSession, Employee, EmployeeDocument, GovernmentPlatform, Language, Appointment, Task, Violation, Individual, Invoice } from './types';
import { ServiceCard } from './components/ServiceCard';
import { EmployeeCard } from './components/EmployeeCard';
import { StatsCard } from './components/StatsCard';
import { CompanyCard } from './components/CompanyCard';
import { LoginScreen } from './components/LoginScreen';
import { AdminSettings } from './components/AdminSettings';
import { GovPlatformsGrid } from './components/GovPlatformsGrid';
import { AppointmentsList } from './components/AppointmentsList';
import { TasksList } from './components/TasksList';
import { IndividualsList } from './components/IndividualsList';
import { InvoicesList } from './components/InvoicesList';
import { DeleteConfirmationModal } from './components/DeleteConfirmationModal';
import { MultiSelect } from './components/MultiSelect';
import { ViolationCard } from './components/ViolationCard';
import { ForgotPasswordScreen } from './components/ForgotPasswordScreen';
import { AppointmentNotificationModal } from './components/AppointmentNotificationModal';
import { extractDocumentDetails } from './services/geminiService';
import { translations } from './translations';
import { Backend, AdminProfileData } from './services/backend';
import { ApiService } from './services/supabaseService';



// Helper to convert file to Base64
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};

export default function App() {
  // Global State with Backend Integration
  const [companies, setCompanies] = useState<Company[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [individuals, setIndividuals] = useState<Individual[]>([]);
  const [govPlatforms, setGovPlatforms] = useState<GovernmentPlatform[]>([]);
  const [nationalities, setNationalities] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [activities, setActivities] = useState<string[]>([]);
  const [authorities, setAuthorities] = useState<string[]>([]);
  const [adminProfile, setAdminProfile] = useState<AdminProfileData>({
    username: import.meta.env.VITE_ADMIN_USERNAME || 'admin',
    password: import.meta.env.VITE_ADMIN_PASSWORD || 'admin',
    email: 'admin@tabe.sa',
    isEmailVerified: false
  });

  // Mobile Menu State
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [isLoadingData, setIsLoadingData] = useState(true);

  // Load Data from Backend on Mount (ASYNC)
  useEffect(() => {
    const loadBackendData = async () => {
      setIsLoadingData(true);
      try {
        // Auto-login removed: We rely on Supabase session persistence or manual login.
        // await ApiService.login('admin', 'admin');

        const [loadedCompanies, loadedTasks, loadedPlatforms, loadedNationalities, loadedCategories, loadedActivities, loadedAuthorities, loadedAdmin] = await Promise.all([
          ApiService.getCompanies(),
          Backend.getTasks(),
          Backend.getGovPlatforms(),
          Backend.getNationalities(),
          Backend.getCategories(),
          Backend.getActivities(),
          Backend.getAuthorities(),
          Backend.getAdminProfile()
        ]);

        setCompanies(loadedCompanies);
        setTasks(loadedTasks);
        setGovPlatforms(loadedPlatforms);
        setNationalities(loadedNationalities);
        setCategories(loadedCategories);
        setActivities(loadedActivities);
        setAuthorities(loadedAuthorities);
        setAdminProfile(loadedAdmin);
      } catch (error) {
        console.error("Failed to load initial data", error);
      } finally {
        setIsLoadingData(false);
      }
    };
    loadBackendData();
  }, []);

  // Persistence Wrappers (Fire and Forget to DB, Instant UI Update)
  const persistCompanies = (newCompanies: Company[]) => {
    setCompanies(newCompanies);
    Backend.saveCompanies(newCompanies);
  };

  const persistTasks = (newTasks: Task[]) => {
    setTasks(newTasks);
    Backend.saveTasks(newTasks);
  };

  const persistIndividuals = (newIndividuals: Individual[]) => {
    setIndividuals(newIndividuals);
    localStorage.setItem('individuals', JSON.stringify(newIndividuals));
  };

  const persistPlatforms = (newPlatforms: GovernmentPlatform[]) => {
    setGovPlatforms(newPlatforms);
    Backend.saveGovPlatforms(newPlatforms);
  };

  const persistNationalities = (newNationalities: string[]) => {
    setNationalities(newNationalities);
    Backend.saveNationalities(newNationalities);
  };

  const persistCategories = (newCategories: string[]) => {
    setCategories(newCategories);
    Backend.saveCategories(newCategories);
  };

  const persistActivities = (newActivities: string[]) => {
    setActivities(newActivities);
    Backend.saveActivities(newActivities);
  };

  const persistAuthorities = (newAuthorities: string[]) => {
    setAuthorities(newAuthorities);
    Backend.saveAuthorities(newAuthorities);
  };

  const persistAdminProfile = (newProfile: AdminProfileData) => {
    setAdminProfile(newProfile);
    Backend.saveAdminProfile(newProfile);
  };

  // Session State with Persistence
  const [session, setSession] = useState<UserSession | null>(() => {
    if (typeof window !== 'undefined') {
      const savedSession = localStorage.getItem('session');
      return savedSession ? JSON.parse(savedSession) : null;
    }
    return null;
  });

  const [loginError, setLoginError] = useState('');
  const [loginSuccess, setLoginSuccess] = useState('');
  const [viewState, setViewState] = useState<'login' | 'forgotPassword' | 'app'>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('session') ? 'app' : 'login';
    }
    return 'login';
  });

  // Language State
  const [lang, setLang] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      const savedLang = localStorage.getItem('lang');
      return (savedLang === 'ar' || savedLang === 'en' || savedLang === 'ur') ? (savedLang as Language) : 'ar';
    }
    return 'ar';
  });

  // Translation helper
  const t = translations[lang];

  // Update direction and persist lang
  useEffect(() => {
    document.documentElement.dir = (lang === 'ar' || lang === 'ur') ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    localStorage.setItem('lang', lang);
  }, [lang]);

  // Persist Session
  useEffect(() => {
    if (session) {
      localStorage.setItem('session', JSON.stringify(session));
      setViewState('app');
    } else {
      localStorage.removeItem('session');
      setViewState('login');
    }
  }, [session]);

  // Auto-Logout Logic
  useEffect(() => {
    if (!session) return;

    // 3 minutes in milliseconds
    const TIMEOUT_MS = 3 * 60 * 1000;
    let timeoutId: NodeJS.Timeout;

    const resetTimer = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        handleLogout();
      }, TIMEOUT_MS);
    };

    // Events to track
    const events = ['mousedown', 'mousemove', 'keydown', 'scroll', 'touchstart'];

    // Attach listeners
    events.forEach(event => {
      window.addEventListener(event, resetTimer);
    });

    // Start timer initially
    resetTimer();

    // Cleanup
    return () => {
      clearTimeout(timeoutId);
      events.forEach(event => {
        window.removeEventListener(event, resetTimer);
      });
    };
  }, [session]);

  // Reusable Language Toggle Component
  const LanguageToggle = () => (
    <div className="flex items-center bg-gray-100/80 p-1 rounded-lg border border-gray-200/50" dir="ltr">
      <button
        onClick={() => setLang('en')}
        className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${lang === 'en' ? 'bg-white text-primary shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
      >
        EN
      </button>
      <button
        onClick={() => setLang('ur')}
        className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${lang === 'ur' ? 'bg-white text-primary shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
      >
        UR
      </button>
      <button
        onClick={() => setLang('ar')}
        className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${lang === 'ar' ? 'bg-white text-primary shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
      >
        AR
      </button>
    </div>
  );

  // Admin Navigation State
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(() => {
    if (typeof window !== 'undefined') return localStorage.getItem('selectedCompanyId');
    return null;
  });
  const [adminTab, setAdminTab] = useState<'dashboard' | 'companies' | 'tasks' | 'settings' | 'gov' | 'individuals'>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('adminTab') as any) || 'dashboard';
    }
    return 'dashboard';
  });

  useEffect(() => {
    if (selectedCompanyId) localStorage.setItem('selectedCompanyId', selectedCompanyId);
    else localStorage.removeItem('selectedCompanyId');
  }, [selectedCompanyId]);

  useEffect(() => {
    localStorage.setItem('adminTab', adminTab);
  }, [adminTab]);
  const [alertFilter, setAlertFilter] = useState<'all' | 'expired' | 'warning'>('all');

  // View Settings
  const [searchTerm, setSearchTerm] = useState('');
  // Initialize viewMode from localStorage
  const [viewMode, setViewMode] = useState<'list' | 'grid'>(() => {
    if (typeof window !== 'undefined') {
      const savedMode = localStorage.getItem('viewMode');
      return (savedMode === 'list' || savedMode === 'grid') ? savedMode : 'list';
    }
    return 'list';
  });

  // Company Dashboard Tabs
  const [companyTab, setCompanyTab] = useState<'services' | 'employees' | 'violations' | 'invoices' | 'gov' | 'appointments'>('services');

  // Notification Modal State
  const [activeNotification, setActiveNotification] = useState<Appointment | null>(null);

  // Persist viewMode changes
  useEffect(() => {
    localStorage.setItem('viewMode', viewMode);
  }, [viewMode]);

  // --- Modal States ---
  const [isAddServiceModalOpen, setIsAddServiceModalOpen] = useState(false);
  const [isAddItemModalOpen, setIsAddItemModalOpen] = useState(false);
  const [isCompanyModalOpen, setIsCompanyModalOpen] = useState(false);
  const [isAddEmployeeModalOpen, setIsAddEmployeeModalOpen] = useState(false);
  const [isAddEmployeeDocModalOpen, setIsAddEmployeeDocModalOpen] = useState(false);
  const [isAddGovPlatformModalOpen, setIsAddGovPlatformModalOpen] = useState(false);
  const [isAddAppointmentModalOpen, setIsAddAppointmentModalOpen] = useState(false);
  const [isAddTaskModalOpen, setIsAddTaskModalOpen] = useState(false);
  const [isAddIndividualModalOpen, setIsAddIndividualModalOpen] = useState(false);
  const [isAddInvoiceModalOpen, setIsAddInvoiceModalOpen] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    isOpen: boolean;
    id: string | null;
    type: 'invoice' | 'violation' | 'company' | 'task' | 'individual' | 'govPlatform' | 'nationality' | 'category' | 'activity' | 'authority' | 'service' | 'subItem' | 'employee' | 'document' | 'appointment' | null;
    title: string;
    message: string;
    parentId?: string; // For nested items like services/employees/documents
  }>({
    isOpen: false,
    id: null,
    type: null,
    title: '',
    message: ''
  });
  const [isAddViolationModalOpen, setIsAddViolationModalOpen] = useState(false);



  // Selection State for Modals
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editingCompanyId, setEditingCompanyId] = useState<string | null>(null);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingViolationId, setEditingViolationId] = useState<string | null>(null);
  const [serviceIdForSubItem, setServiceIdForSubItem] = useState<string | null>(null);
  const [employeeIdForDoc, setEmployeeIdForDoc] = useState<string | null>(null);
  const [editingIndividualId, setEditingIndividualId] = useState<string | null>(null);
  const [editingInvoiceId, setEditingInvoiceId] = useState<string | null>(null);

  // --- Form States ---
  const [newCompany, setNewCompany] = useState<Partial<Company>>({});

  const [newService, setNewService] = useState<Partial<Service>>({});
  const [newServiceFile, setNewServiceFile] = useState<File | null>(null);
  const [newServiceLogo, setNewServiceLogo] = useState<File | null>(null);

  const [newItem, setNewItem] = useState<Partial<SubItem>>({});
  const [newItemFile, setNewItemFile] = useState<File | null>(null);

  const [newEmployee, setNewEmployee] = useState<Partial<Employee>>({});
  const [newEmployeeDoc, setNewEmployeeDoc] = useState<Partial<EmployeeDocument>>({ type: 'iqama' });
  const [newEmployeeDocFile, setNewEmployeeDocFile] = useState<File | null>(null);

  const [newGovPlatform, setNewGovPlatform] = useState<Partial<GovernmentPlatform>>({});

  const [newAppointment, setNewAppointment] = useState<Partial<Appointment>>({});
  const [newInvoice, setNewInvoice] = useState<Partial<Invoice>>({});

  const [newTask, setNewTask] = useState<Partial<Task>>({ priority: 'medium', status: 'pending' });
  const [newIndividual, setNewIndividual] = useState<Partial<Individual>>({});

  const [newViolation, setNewViolation] = useState<Partial<Violation>>({});
  const [newViolationFile, setNewViolationFile] = useState<File | null>(null);

  // AI Loading State
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // --- Authentication Handlers ---
  // --- Authentication Handlers ---
  const handleLogin = async (email: string, pass: string, isRegistering?: boolean): Promise<boolean> => {
    // Admin Login (Using Admin Profile State)
    /*
    const isRecoveryPassword = pass === 'admin-recovery' || pass === '0599333879';
    // Allow login if email matches admin email OR username (if they type 'admin' and validation passes)
    if ((email === adminProfile.email || email === adminProfile.username || (isRecoveryPassword && email === 'admin')) && (pass === adminProfile.password || isRecoveryPassword)) {
      setSession({ role: 'admin', name: (lang === 'ar' ? 'المدير العام' : lang === 'ur' ? 'جنرل مینیجر' : 'General Manager') });
      setViewState('app');
      return true;
    }
    */

    // Company User Login via API (Supabase)
    try {
      if (isRegistering) {
        const regResult = await ApiService.register(email, pass);
        if (!regResult.success) {
          console.warn("Registration failed:", regResult.error);
          setLoginError(regResult.error || "Registration Failed");
          return false;
        }
        if (regResult.session) {
          setSession({ role: 'user', name: email });
          setViewState('app');
          return true;
        } else {
          setLoginSuccess("تم التسجيل بنجاح! يرجى التحقق من بريدك الإلكتروني لتأكيد الحساب.");
          setLoginError('');
          return false;
        }
      }

      const result = await ApiService.login(email, pass);
      if (result.success && result.user) {
        // Fetch companies owned by this user (RLS ensures we only get theirs)
        const freshCompanies = await ApiService.getCompanies();
        setCompanies(freshCompanies); // Update local state

        if (freshCompanies.length > 0) {
          // Auto-select the first company
          const company = freshCompanies[0];
          setSession({ role: 'user', companyId: company.id, name: company.name });
          setViewState('app');
          setActiveNotification(null);
          return true;
        } else {
          // User has account but no company. Login as user without companyId?
          // Only if session interface allows optional companyId. 
          // Yes: companyId?: string.
          setSession({ role: 'user', name: result.user.email || 'User' });
          setViewState('app');
          return true;
        }
      } else {
        console.warn("Login failed:", result.error);
        setLoginError(result.error || t.loginError);
        return false;
      }
    } catch (e) {
      console.error("Login API Error", e);
      setLoginError(t.loginError);
      return false;
    }
  };

  const handleLogout = () => {
    setSession(null);
    setSelectedCompanyId(null);
    setAdminTab('dashboard');
    setLoginError('');
    setViewState('login');
    setActiveNotification(null);
  };

  const handleForgotPassword = () => {
    setViewState('forgotPassword');
    setLoginError('');
  };

  const handleResetPassword = async (email: string, newPass: string): Promise<boolean> => {
    // 1. Check if it's Admin
    if (adminProfile.email === email) {
      persistAdminProfile({ ...adminProfile, password: newPass });
      return true;
    }

    // 2. Check if it's a Company User
    const companyIndex = companies.findIndex(c => c.email === email || c.username === email);

    if (companyIndex !== -1) {
      const updatedCompanies = [...companies];
      updatedCompanies[companyIndex] = {
        ...updatedCompanies[companyIndex],
        password: newPass
      };
      persistCompanies(updatedCompanies);
      return true;
    }

    return false;
  };

  // --- Data Access Helpers ---

  // Determine which company's data to show
  const activeCompanyId = session?.role === 'user' ? session.companyId : selectedCompanyId;
  const activeCompany = companies.find(c => c.id === activeCompanyId);
  const services = activeCompany ? activeCompany.services : [];
  const employees = activeCompany ? activeCompany.employees || [] : [];
  const appointments = activeCompany ? activeCompany.appointments || [] : [];
  const violations = activeCompany ? activeCompany.violations || [] : [];

  const isReadOnly = session?.role === 'user';

  // Statistics Calculation (Single Company)
  const totalServices = services.length;
  const totalItems = services.reduce((acc, s) => acc + s.items.length, 0);

  // Collect all expiring dates (Services, SubItems, EmployeeDocs)
  const getAllExpirables = () => {
    let all: { endDate: string }[] = [];
    services.forEach(s => {
      if (s.endDate) all.push({ endDate: s.endDate });
      s.items.forEach(i => all.push({ endDate: i.endDate }));
    });
    employees.forEach(e => {
      e.documents.forEach(d => all.push({ endDate: d.endDate }));
    });
    return all;
  };
  const allExpirables = getAllExpirables();
  const expiringSoon = allExpirables.filter(i => {
    const end = new Date(i.endDate);
    const now = new Date();
    const diff = Math.ceil((end.getTime() - now.getTime()) / (1000 * 3600 * 24));
    return diff > 0 && diff < 30;
  }).length;
  const expired = allExpirables.filter(i => new Date(i.endDate) < new Date()).length;

  // Global Admin Stats Calculation
  const globalStats = useMemo(() => {
    let totalCompanies = companies.length;
    let totalGlobalServices = 0;
    let totalGlobalExpired = 0;
    let totalGlobalExpiring = 0;
    let allAlerts: {
      companyId: string;
      companyName: string;
      title: string;
      endDate: string;
      type: 'expired' | 'warning';
      category?: string;
    }[] = [];

    companies.forEach(comp => {
      // Check Services
      comp.services.forEach(srv => {
        totalGlobalServices++;
        if (srv.endDate) {
          const end = new Date(srv.endDate);
          const now = new Date();
          const diff = Math.ceil((end.getTime() - now.getTime()) / (1000 * 3600 * 24));
          if (end < now) {
            totalGlobalExpired++;
            allAlerts.push({ companyId: comp.id, companyName: comp.name, title: srv.name, endDate: srv.endDate, type: 'expired', category: srv.category });
          } else if (diff > 0 && diff < 30) {
            totalGlobalExpiring++;
            allAlerts.push({ companyId: comp.id, companyName: comp.name, title: srv.name, endDate: srv.endDate, type: 'warning', category: srv.category });
          }
        }
        srv.items.forEach(item => {
          const end = new Date(item.endDate);
          const now = new Date();
          const diff = Math.ceil((end.getTime() - now.getTime()) / (1000 * 3600 * 24));
          if (end < now) {
            totalGlobalExpired++;
            allAlerts.push({ companyId: comp.id, companyName: comp.name, title: `${srv.name} - ${item.name}`, endDate: item.endDate, type: 'expired' });
          } else if (diff > 0 && diff < 30) {
            totalGlobalExpiring++;
            allAlerts.push({ companyId: comp.id, companyName: comp.name, title: `${srv.name} - ${item.name}`, endDate: item.endDate, type: 'warning' });
          }
        });
      });
      // Check Employees
      comp.employees?.forEach(emp => {
        emp.documents.forEach(doc => {
          const end = new Date(doc.endDate);
          const now = new Date();
          const diff = Math.ceil((end.getTime() - now.getTime()) / (1000 * 3600 * 24));
          if (end < now) {
            totalGlobalExpired++;
            allAlerts.push({ companyId: comp.id, companyName: comp.name, title: `${emp.name} - ${doc.name}`, endDate: doc.endDate, type: 'expired', category: t.employeesTab });
          } else if (diff > 0 && diff < 30) {
            totalGlobalExpiring++;
            allAlerts.push({ companyId: comp.id, companyName: comp.name, title: `${emp.name} - ${doc.name}`, endDate: doc.endDate, type: 'warning', category: t.employeesTab });
          }
        });
      });
    });
    allAlerts.sort((a, b) => new Date(a.endDate).getTime() - new Date(b.endDate).getTime());
    return { totalCompanies, totalGlobalServices, totalGlobalExpired, totalGlobalExpiring, allAlerts };
  }, [companies, lang]);



  // Handlers for Tasks (CRUD)
  const handleAddOrUpdateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.title || !newTask.dueDate) return;

    if (editingTaskId) {
      persistTasks(tasks.map(t => t.id === editingTaskId ? { ...t, ...newTask } as Task : t));
    } else {
      const task: Task = {
        id: Date.now().toString(),
        title: newTask.title!,
        description: newTask.description || '',
        dueDate: newTask.dueDate!,
        priority: newTask.priority || 'medium',
        status: newTask.status || 'pending',
        companyId: newTask.companyId,
        fullName: newTask.fullName,
        idNumber: newTask.idNumber,
        birthDate: newTask.birthDate,
        socialStatus: newTask.socialStatus,
        nationalAddress: newTask.nationalAddress,
        email: newTask.email,
        contactNumber: newTask.contactNumber
      };
      persistTasks([...tasks, task]);
    }
    setIsAddTaskModalOpen(false);
    setNewTask({ priority: 'medium', status: 'pending' });
    setEditingTaskId(null);
  };

  const handleToggleTaskStatus = (id: string) => {
    persistTasks(tasks.map(t => t.id === id ? { ...t, status: t.status === 'pending' ? 'completed' : 'pending' } : t));
  };

  const handleEditTask = (task: Task) => {
    setNewTask({ ...task });
    setEditingTaskId(task.id);
    setIsAddTaskModalOpen(true);
  };

  const handleDeleteTask = (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (task) setDeleteConfirmation({ isOpen: true, type: 'task', id, title: task.title, message: t.deleteWarning });
  };

  // Handlers for Violations (CRUD)
  const handleAddOrUpdateViolation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newViolation.authority || !newViolation.violationNumber || !activeCompanyId) return;

    const violationData: Violation = {
      id: editingViolationId || Date.now().toString(),
      authority: newViolation.authority!,
      violationNumber: newViolation.violationNumber!,
      violationClause: newViolation.violationClause || '',
      amount: newViolation.amount ? Number(newViolation.amount) : 0,
      date: newViolation.date || new Date().toISOString().split('T')[0],
      objectionStartDate: newViolation.objectionStartDate || new Date().toISOString().split('T')[0],
      objectionEndDate: newViolation.objectionEndDate || new Date().toISOString().split('T')[0],
      notes: newViolation.notes || '',
      attachment: newViolationFile ? { name: newViolationFile.name, type: newViolationFile.type, url: await fileToBase64(newViolationFile), dateAdded: new Date().toISOString() } : newViolation.attachment
    };

    persistCompanies(companies.map(c => {
      if (c.id === activeCompanyId) {
        let updatedViolations = [...(c.violations || [])];
        if (editingViolationId) {
          updatedViolations = updatedViolations.map(v => v.id === editingViolationId ? violationData : v);
        } else {
          updatedViolations.push(violationData);
        }
        return { ...c, violations: updatedViolations };
      }
      return c;
    }));

    setIsAddViolationModalOpen(false);
    setNewViolation({});
    setNewViolationFile(null);
    setEditingViolationId(null);
  };

  const handleEditViolation = (violation: Violation) => {
    setNewViolation({ ...violation });
    setEditingViolationId(violation.id);
    setIsAddViolationModalOpen(true);
  };

  const handleDeleteViolation = (id: string) => {
    const v = violations.find(v => v.id === id);
    if (v) setDeleteConfirmation({ isOpen: true, type: 'violation', id, title: `${v.authority} - ${v.violationNumber}`, message: t.deleteWarning });
  };

  // Handlers for Nationalities, Categories, Activities, Authorities (CRUD)
  const handleAddNationality = (name: string) => {
    if (name && !nationalities.includes(name)) persistNationalities([...nationalities, name]);
  };
  const handleDeleteNationality = (name: string) => {
    setDeleteConfirmation({ isOpen: true, type: 'nationality', id: name, title: name, message: t.deleteWarning });
  };

  const handleAddCategory = (name: string) => {
    if (name && !categories.includes(name)) persistCategories([...categories, name]);
  };
  const handleDeleteCategory = (name: string) => {
    setDeleteConfirmation({ isOpen: true, type: 'category', id: name, title: name, message: t.deleteWarning });
  };

  const handleAddActivity = (name: string) => {
    if (name && !activities.includes(name)) persistActivities([...activities, name]);
  };
  const handleDeleteActivity = (name: string) => {
    setDeleteConfirmation({ isOpen: true, type: 'activity', id: name, title: name, message: t.deleteWarning });
  };

  const handleAddAuthority = (name: string) => {
    if (name && !authorities.includes(name)) persistAuthorities([...authorities, name]);
  };
  const handleDeleteAuthority = (name: string) => {
    setDeleteConfirmation({ isOpen: true, type: 'authority', id: name, title: name, message: t.deleteWarning });
  };

  // --- Company Management Handlers ---
  // --- Company Management Handlers ---
  const handleAddOrUpdateCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    // Validation: Only name is strictly required for the company itself
    if (!newCompany.name) return;

    // Use session email if available and not explicitly provided
    const companyEmail = newCompany.email || session?.name || '';

    if (editingCompanyId) {
      // Logic for Update (TODO: Implement Update Endpoint)
      persistCompanies(companies.map(c => {
        if (c.id === editingCompanyId) return { ...c, ...newCompany, email: companyEmail };
        return c;
      }));
    } else {
      // Logic for Create -> Use Real API
      const companyPayload: Company = {
        id: Date.now().toString(), // Helper ID, will be replaced by DB
        name: newCompany.name!,
        ownerName: newCompany.ownerName || '',
        mobileNumber: newCompany.mobileNumber || '',
        activity: newCompany.activity || '',
        activities: newCompany.activities || [],
        email: companyEmail,
        username: companyEmail, // Use email as username for consistency
        password: '***', // Not used for Supabase Auth linked companies
        services: [], employees: [], appointments: [], violations: []
      };

      try {
        const res = await ApiService.addCompany(companyPayload);
        if (res.success && res.data) {
          // Success
          // We re-fetch to be safe and get the real DB ID
          const freshData = await ApiService.getCompanies();
          setCompanies(freshData);

          // Auto-Select the new company
          const newComp = freshData.find(c => c.name === companyPayload.name) || freshData[freshData.length - 1];
          if (newComp) {
            setSession({ ...session!, companyId: newComp.id, name: newComp.name }); // Update session to show dashboard
            setSelectedCompanyId(newComp.id);
          }
        } else {
          alert("Failed to create company: " + (res.error || "Unknown error"));
        }
      } catch (e) {
        console.error("Add company error", e);
        alert("An error occurred while creating the company.");
      }
    }
    closeCompanyModal();
  };

  const handleEditCompany = (company: Company) => { setNewCompany({ ...company }); setEditingCompanyId(company.id); setIsCompanyModalOpen(true); };
  const closeCompanyModal = () => { setIsCompanyModalOpen(false); setNewCompany({}); setEditingCompanyId(null); };
  const handleDeleteCompany = (id: string) => { const item = companies.find(c => c.id === id); if (item) setDeleteConfirmation({ isOpen: true, type: 'company', id, title: item.name, message: t.deleteWarning }); };

  // --- Gov Platforms Handlers ---
  const handleAddGovPlatform = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGovPlatform.name || !newGovPlatform.url) return;
    const platform: GovernmentPlatform = { id: Date.now().toString(), name: newGovPlatform.name, url: newGovPlatform.url, description: newGovPlatform.description || '' };
    persistPlatforms([...govPlatforms, platform]);
    setIsAddGovPlatformModalOpen(false);
    setNewGovPlatform({});
  };
  const handleDeleteGovPlatform = (id: string) => { const item = govPlatforms.find(p => p.id === id); if (item) setDeleteConfirmation({ isOpen: true, type: 'govPlatform', id, title: item.name, message: t.deleteWarning }); };

  // --- Appointments Handlers ---
  const handleAddAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAppointment.title || !newAppointment.date || !newAppointment.time || !activeCompanyId) return;
    const apt: Appointment = { id: Date.now().toString(), title: newAppointment.title, date: newAppointment.date, time: newAppointment.time, notes: newAppointment.notes || '', status: 'pending', createdBy: 'admin' };
    persistCompanies(companies.map(c => { if (c.id === activeCompanyId) return { ...c, appointments: [...(c.appointments || []), apt] }; return c; }));
    setIsAddAppointmentModalOpen(false);
    setNewAppointment({});
  };
  const handleUpdateAppointmentStatus = (id: string, status: 'confirmed' | 'declined') => { if (!activeCompanyId) return; persistCompanies(companies.map(c => { if (c.id === activeCompanyId) { const updatedApts = c.appointments.map(a => a.id === id ? { ...a, status } : a); return { ...c, appointments: updatedApts }; } return c; })); };
  const handleDeleteAppointment = (id: string) => { const apt = appointments.find(a => a.id === id); if (apt) setDeleteConfirmation({ isOpen: true, type: 'appointment', id, title: apt.title, message: t.deleteWarning }); };

  // Service/Item Handlers
  const updateCompanyServices = (companyId: string, updatedServices: Service[]) => { persistCompanies(companies.map(c => { if (c.id === companyId) return { ...c, services: updatedServices }; return c; })); };
  const updateCompanyEmployees = (companyId: string, updatedEmployees: Employee[]) => { persistCompanies(companies.map(c => { if (c.id === companyId) return { ...c, employees: updatedEmployees }; return c; })); };

  const handleAddEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmployee.name || !activeCompanyId) return;
    const employee: Employee = { id: Date.now().toString(), name: newEmployee.name, jobTitle: newEmployee.jobTitle || '', nationality: newEmployee.nationality || '', salaryAmount: newEmployee.salaryAmount ? Number(newEmployee.salaryAmount) : undefined, documents: [] };
    updateCompanyEmployees(activeCompanyId, [...employees, employee]);
    setIsAddEmployeeModalOpen(false);
    setNewEmployee({});
  };

  const handleAddOrUpdateService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newService.name || !activeCompanyId) return;

    let uploadedDocUrl = undefined;
    if (newServiceFile) {
      const uploadRes = await ApiService.uploadFile(newServiceFile);
      if (uploadRes.success) {
        uploadedDocUrl = uploadRes.url;
      } else {
        alert("Upload failed: " + uploadRes.error);
        return;
      }
    }

    const payload = {
      companyId: activeCompanyId,
      id: editingServiceId || undefined,
      name: newService.name,
      category: newService.category,
      startDate: newService.startDate,
      endDate: newService.endDate,
      dueDate: newService.dueDate,
      // Preserve old url if editing and no new file uploaded
      docUrl: uploadedDocUrl || newService.document?.url,
    };

    const res = await ApiService.addService(payload);

    if (res.success) {
      // Refresh Data
      const freshData = await ApiService.getCompanies();
      setCompanies(freshData);
      closeServiceModal();
    } else {
      alert("Failed to save service: " + res.error);
    }
  };

  const handleAddOrUpdateItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceIdForSubItem || !newItem.name || !newItem.endDate || !activeCompanyId) return;
    const updatedServices = await Promise.all(services.map(async s => {
      if (s.id === serviceIdForSubItem) {
        let updatedItems = [...s.items];
        if (editingItemId) {
          updatedItems = await Promise.all(updatedItems.map(async item => item.id === editingItemId ? { ...item, ...newItem, document: newItemFile ? { name: newItemFile.name, type: newItemFile.type, url: await fileToBase64(newItemFile), dateAdded: new Date().toISOString() } : item.document } as SubItem : item));
        } else {
          const item: SubItem = { id: Date.now().toString(), name: newItem.name, startDate: newItem.startDate || new Date().toISOString().split('T')[0], endDate: newItem.endDate, status: 'active', document: newItemFile ? { name: newItemFile.name, type: newItemFile.type, url: await fileToBase64(newItemFile), dateAdded: new Date().toISOString() } : undefined };
          updatedItems.push(item);
        }
        return { ...s, items: updatedItems };
      }
      return s;
    }));
    updateCompanyServices(activeCompanyId, updatedServices);
    closeItemModal();
  };

  const handleDeleteEmployee = (id: string) => { const emp = employees.find(e => e.id === id); if (emp) setDeleteConfirmation({ isOpen: true, type: 'employee', id, title: emp.name, message: t.deleteWarning }); };
  const handleDeleteEmployeeDocument = (employeeId: string, docId: string) => { const emp = employees.find(e => e.id === employeeId); const doc = emp?.documents.find(d => d.id === docId); if (emp && doc) setDeleteConfirmation({ isOpen: true, type: 'document', id: docId, parentId: employeeId, title: `${doc.name} - ${emp.name}`, message: t.deleteWarning }); };
  const handleDeleteService = (id: string) => { const service = services.find(s => s.id === id); if (service) setDeleteConfirmation({ isOpen: true, type: 'service', id, title: service.name, message: t.deleteWarning }); };
  const handleDeleteSubItem = (serviceId: string, itemId: string) => {
    const service = services.find(s => s.id === serviceId);
    const item = service?.items.find(i => i.id === itemId);
    if (item) setDeleteConfirmation({ isOpen: true, type: 'subItem', id: itemId, parentId: serviceId, title: item.name, message: t.deleteWarning });
  };

  const closeServiceModal = () => { setIsAddServiceModalOpen(false); setNewService({}); setNewServiceFile(null); setNewServiceLogo(null); setEditingServiceId(null); };
  const closeItemModal = () => { setIsAddItemModalOpen(false); setNewItem({}); setNewItemFile(null); setEditingItemId(null); setServiceIdForSubItem(null); };
  const openAddServiceModal = () => { setNewService({ endDate: new Date().toISOString().split('T')[0] }); setNewServiceFile(null); setNewServiceLogo(null); setEditingServiceId(null); setIsAddServiceModalOpen(true); };
  const openEditServiceModal = (service: Service) => { setNewService({ ...service }); setNewServiceFile(null); setNewServiceLogo(null); setEditingServiceId(service.id); setIsAddServiceModalOpen(true); };
  const openAddItemModal = (serviceId: string) => { setServiceIdForSubItem(serviceId); setNewItem({ endDate: new Date().toISOString().split('T')[0] }); setNewItemFile(null); setEditingItemId(null); setIsAddItemModalOpen(true); };
  const openEditItemModal = (serviceId: string, item: SubItem) => { setServiceIdForSubItem(serviceId); setNewItem({ ...item }); setNewItemFile(null); setEditingItemId(item.id); setIsAddItemModalOpen(true); };

  const handleAddEmployeeDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!employeeIdForDoc || !newEmployeeDoc.endDate || !newEmployeeDoc.number || !activeCompanyId) return;
    const updatedEmployees = await Promise.all(employees.map(async emp => {
      if (emp.id === employeeIdForDoc) {
        const doc: EmployeeDocument = { id: Date.now().toString(), name: newEmployeeDoc.name || t.docTypes.other, type: newEmployeeDoc.type || 'other', number: newEmployeeDoc.number, startDate: newEmployeeDoc.startDate, endDate: newEmployeeDoc.endDate, document: newEmployeeDocFile ? { name: newEmployeeDocFile.name, type: newEmployeeDocFile.type, url: await fileToBase64(newEmployeeDocFile), dateAdded: new Date().toISOString() } : undefined };
        return { ...emp, documents: [...emp.documents, doc] };
      }
      return emp;
    }));
    updateCompanyEmployees(activeCompanyId, updatedEmployees);
    setIsAddEmployeeDocModalOpen(false);
    setNewEmployeeDoc({ type: 'iqama' });
    setNewEmployeeDocFile(null);
    setEmployeeIdForDoc(null);
  };

  const handleAddOrUpdateIndividual = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingIndividualId) {
      const updated = individuals.map(i => i.id === editingIndividualId ? { ...i, ...newIndividual } as Individual : i);
      persistIndividuals(updated);
    } else {
      const individual: Individual = {
        id: Date.now().toString(),
        fullName: newIndividual.fullName || '',
        idNumber: newIndividual.idNumber || '',
        contactNumber: newIndividual.contactNumber || '',
        birthDate: newIndividual.birthDate || '',
        socialStatus: newIndividual.socialStatus || '',
        nationalAddress: newIndividual.nationalAddress || '',
        email: newIndividual.email || '',
        notes: newIndividual.notes || ''
      };
      persistIndividuals([...individuals, individual]);
    }
    setIsAddIndividualModalOpen(false);
    setNewIndividual({});
    setEditingIndividualId(null);
  };

  const handleEditIndividual = (individual: Individual) => {
    setNewIndividual(individual);
    setEditingIndividualId(individual.id);
    setIsAddIndividualModalOpen(true);
  };

  const handleDeleteIndividual = (id: string) => {
    const individual = individuals.find(i => i.id === id);
    if (individual) {
      setDeleteConfirmation({
        isOpen: true,
        type: 'individual',
        id,
        title: individual.fullName,
        message: t.deleteWarning || t.confirmDelete
      });
    }
  };

  const handleAddOrUpdateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCompanyId) return;

    if (editingInvoiceId) {
      const updatedCompanies = companies.map(c => {
        if (c.id === activeCompanyId) {
          const updatedInvoices = (c.invoices || []).map(inv => inv.id === editingInvoiceId ? { ...inv, ...newInvoice } as Invoice : inv);
          return { ...c, invoices: updatedInvoices };
        }
        return c;
      });
      Backend.saveCompanies(updatedCompanies);
      setCompanies(updatedCompanies);
    } else {
      const updatedCompanies = companies.map(c => {
        if (c.id === activeCompanyId) {
          const invoice: Invoice = {
            id: Date.now().toString(),
            invoiceNumber: newInvoice.invoiceNumber || '',
            amount: newInvoice.amount || 0,
            penaltyAmount: newInvoice.penaltyAmount || 0,
            issueDate: newInvoice.issueDate || '',
            dueDate: newInvoice.dueDate || '',
            status: newInvoice.status || 'unpaid'
          };
          return { ...c, invoices: [...(c.invoices || []), invoice] };
        }
        return c;
      });
      Backend.saveCompanies(updatedCompanies);
      setCompanies(updatedCompanies);
    }
    setIsAddInvoiceModalOpen(false);
    setNewInvoice({});
    setEditingInvoiceId(null);
  };

  const handleEditInvoice = (invoice: Invoice) => {
    setNewInvoice(invoice);
    setEditingInvoiceId(invoice.id);
    setIsAddInvoiceModalOpen(true);
  };

  const handleDeleteInvoice = (id: string) => {
    if (!activeCompanyId) return;
    setDeleteConfirmation({
      isOpen: true,
      id,
      type: 'invoice',
      title: t.deleteConfirmTitle || t.confirmDelete, // Fallback if specific title missing
      message: t.deleteWarning || t.confirmDelete
    });
  };

  const confirmDeleteAction = () => {
    if (!deleteConfirmation.id) return;

    const { id, type, parentId } = deleteConfirmation;

    switch (type) {
      case 'company':
        const remainingCompanies = companies.filter(c => c.id !== id);
        persistCompanies(remainingCompanies);
        if (selectedCompanyId === id) setSelectedCompanyId(null);
        break;

      case 'task':
        const updatedTasks = tasks.filter(t => t.id !== id);
        persistTasks(updatedTasks);
        break;

      case 'individual':
        const remainingIndividuals = individuals.filter(i => i.id !== id);
        persistIndividuals(remainingIndividuals);
        break;

      case 'govPlatform':
        const remainingPlatforms = govPlatforms.filter(p => p.id !== id);
        persistPlatforms(remainingPlatforms);
        break;

      case 'nationality':
        const remainingNationalities = nationalities.filter(n => n !== id);
        persistNationalities(remainingNationalities);
        break;

      case 'category':
        const remainingCategories = categories.filter(c => c !== id);
        persistCategories(remainingCategories);
        break;

      case 'activity':
        const remainingActivities = activities.filter(a => a !== id);
        persistActivities(remainingActivities);
        break;

      case 'authority':
        const remainingAuthorities = authorities.filter(a => a !== id);
        persistAuthorities(remainingAuthorities);
        break;

      case 'invoice':
        if (activeCompanyId) {
          const updatedCompanies = companies.map(c => {
            if (c.id === activeCompanyId) {
              return { ...c, invoices: (c.invoices || []).filter(inv => inv.id !== id) };
            }
            return c;
          });
          Backend.saveCompanies(updatedCompanies);
          setCompanies(updatedCompanies);
        }
        break;

      case 'violation':
        if (activeCompanyId) {
          const updatedCompanies = companies.map(c => {
            if (c.id === activeCompanyId) {
              return { ...c, violations: (c.violations || []).filter(v => v.id !== id) };
            }
            return c;
          });
          Backend.saveCompanies(updatedCompanies);
          setCompanies(updatedCompanies);
        }
        break;

      case 'service':
        if (activeCompanyId) {
          const updatedCompanies = companies.map(c => {
            if (c.id === activeCompanyId) {
              return { ...c, services: (c.services || []).filter(s => s.id !== id) };
            }
            return c;
          });
          Backend.saveCompanies(updatedCompanies);
          setCompanies(updatedCompanies);
        }
        break;

      case 'employee':
        if (activeCompanyId) {
          const updatedCompanies = companies.map(c => {
            if (c.id === activeCompanyId) {
              return { ...c, employees: (c.employees || []).filter(e => e.id !== id) };
            }
            return c;
          });
          Backend.saveCompanies(updatedCompanies);
          setCompanies(updatedCompanies);
        }
        break;

      case 'appointment':
        if (activeCompanyId) {
          const updatedCompanies = companies.map(c => {
            if (c.id === activeCompanyId) return { ...c, appointments: (c.appointments || []).filter(a => a.id !== id) };
            return c;
          });
          Backend.saveCompanies(updatedCompanies);
          setCompanies(updatedCompanies);
        }
        break;

      case 'subItem':
        if (activeCompanyId && parentId) { // parentId is serviceId
          const updatedCompanies = companies.map(c => {
            if (c.id === activeCompanyId) {
              const updatedServices = (c.services || []).map(s => {
                if (s.id === parentId) {
                  return { ...s, items: s.items.filter(i => i.id !== id) };
                }
                return s;
              });
              return { ...c, services: updatedServices };
            }
            return c;
          });
          Backend.saveCompanies(updatedCompanies);
          setCompanies(updatedCompanies);
        }
        break;

      case 'document':
        if (activeCompanyId && parentId) { // parentId is employeeId
          const updatedCompanies = companies.map(c => {
            if (c.id === activeCompanyId) {
              const updatedEmployees = (c.employees || []).map(emp => {
                if (emp.id === parentId) {
                  return { ...emp, documents: emp.documents.filter(d => d.id !== id) };
                }
                return emp;
              });
              return { ...c, employees: updatedEmployees };
            }
            return c;
          });
          Backend.saveCompanies(updatedCompanies);
          setCompanies(updatedCompanies);
        }
        break;

    }

    setDeleteConfirmation({ ...deleteConfirmation, isOpen: false });
  };

  const handleFileAnalysis = async (file: File, onSetFile: (f: File) => void, onUpdateData: React.Dispatch<React.SetStateAction<any>>) => {
    onSetFile(file);
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

    // Only attempt analysis if key is present and looks valid
    if (apiKey && apiKey !== 'YOUR_API_KEY_HERE') {
      setIsAnalyzing(true);
      try {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = async () => {
          const base64 = (reader.result as string).split(',')[1];
          try {
            const result = await extractDocumentDetails(base64, file.type);
            onUpdateData((prev: any) => ({
              ...prev,
              name: prev.name && prev.name.length > 0 ? prev.name : (result.title || prev.name),
              startDate: result.startDate || prev.startDate,
              endDate: result.endDate || prev.endDate
            }));
          } catch (err) {
            console.warn("AI Analysis skipped or failed:", err);
          } finally {
            setIsAnalyzing(false);
          }
        }
      } catch (error) { setIsAnalyzing(false); }
    }
  };

  const filteredServices = services.filter(s => s.name.includes(searchTerm) || s.items.some(i => i.name.includes(searchTerm)));
  const filteredEmployees = employees.filter(e => e.name.includes(searchTerm) || e.nationality.includes(searchTerm) || e.jobTitle.includes(searchTerm));
  const filteredCompanies = companies.filter(c => c.name.includes(searchTerm) || c.ownerName.includes(searchTerm));
  const filteredTasks = tasks.filter(t => t.title.includes(searchTerm) || t.description.includes(searchTerm));
  const filteredViolations = violations.filter(v => v.authority.includes(searchTerm) || v.violationNumber.includes(searchTerm) || v.violationClause.includes(searchTerm));

  if (viewState === 'forgotPassword') return <ForgotPasswordScreen onBackToLogin={() => setViewState('login')} onResetPassword={handleResetPassword} adminEmail={adminProfile.email} t={t} lang={lang} />;
  if (viewState === 'login') return <div className="relative"><div className="absolute top-4 left-4 ltr:right-4 ltr:left-auto z-50"><LanguageToggle /></div><LoginScreen onLogin={handleLogin} onForgotPassword={handleForgotPassword} error={loginError} successMessage={loginSuccess} t={t} lang={lang} /></div>;
  if (!session) return null;
  if (isLoadingData) return <div className="min-h-screen flex items-center justify-center bg-gray-50"><div className="flex flex-col items-center gap-2 text-primary"><Loader2 size={48} className="animate-spin" /><p className="font-medium animate-pulse">{t.analyzing} Data from Cloud...</p></div></div>;

  return (
    <div className="min-h-screen bg-gray-50/50 pb-20">
      {session.role === 'admin' && !selectedCompanyId ? (
        <div className="min-h-screen bg-gray-50/50">
          <nav className="bg-white border-b border-gray-200 sticky top-0 z-30">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between h-16">
                <div className="flex items-center gap-3">
                  <div className="md:hidden">
                    <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                      {isMobileMenuOpen ? <X size={24} /> : <List size={24} />}
                    </button>
                  </div>
                  <div className="bg-gray-900 text-white p-2 rounded-lg hidden sm:block"><Briefcase size={24} /></div>
                  <span className="text-2xl font-bold text-gray-800">{t.appName}</span>
                </div>

                <div className="hidden md:flex items-center bg-gray-100 rounded-lg p-1 overflow-x-auto">
                  <button onClick={() => setAdminTab('dashboard')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${adminTab === 'dashboard' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}><LayoutDashboard size={16} />{t.dashboard}</button>
                  <button onClick={() => setAdminTab('companies')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${adminTab === 'companies' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}><Building2 size={16} />{t.companies}</button>
                  <button onClick={() => setAdminTab('tasks')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${adminTab === 'tasks' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}><ListTodo size={16} />{t.tasks}</button>
                  <button onClick={() => setAdminTab('individuals')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${adminTab === 'individuals' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}><Users size={16} />{t.individuals}</button>
                  <button onClick={() => setAdminTab('gov')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${adminTab === 'gov' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}><Globe size={16} />{t.govPlatforms}</button>
                  <button onClick={() => setAdminTab('settings')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${adminTab === 'settings' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}><Settings size={16} />{t.settings}</button>
                </div>

                <div className="flex items-center gap-2 sm:gap-4">
                  <div className="hidden sm:block">
                    <LanguageToggle />
                  </div>
                  <div className="relative">
                    <Bell className="text-gray-500 hover:text-gray-700 cursor-pointer" size={24} />
                    {globalStats.totalGlobalExpiring > 0 && (<span className="absolute -top-1 -right-1 rtl:-right-1 ltr:-left-1 bg-red-500 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full animate-pulse">{globalStats.totalGlobalExpiring + globalStats.totalGlobalExpired}</span>)}
                  </div>
                  <span className="text-sm font-medium text-gray-600 hidden md:block border-r border-gray-200 pr-4 mr-1 ltr:border-r-0 ltr:border-l ltr:pr-0 ltr:pl-4 ltr:mr-0 ltr:ml-1">{t.welcome}, {session.name}</span>
                  <button onClick={handleLogout} className="text-gray-500 hover:text-red-600 flex items-center gap-1 text-sm font-bold"><LogOut size={18} /></button>
                </div>
              </div>
            </div>

            {/* Mobile Menu Dropdown */}
            {isMobileMenuOpen && (
              <div className="md:hidden border-t border-gray-100 bg-white animate-in slide-in-from-top-5 duration-200 shadow-lg">
                <div className="px-4 py-3 space-y-2">
                  <div className="pb-3 mb-2 border-b border-gray-50 flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-500">{t.welcome}, {session.name}</span>
                    <LanguageToggle />
                  </div>
                  <button onClick={() => { setAdminTab('dashboard'); setIsMobileMenuOpen(false); }} className={`w-full text-start px-4 py-3 rounded-xl text-sm font-bold transition-all flex items-center gap-3 ${adminTab === 'dashboard' ? 'bg-primary/5 text-primary' : 'text-gray-600 hover:bg-gray-50'}`}><LayoutDashboard size={20} />{t.dashboard}</button>
                  <button onClick={() => { setAdminTab('companies'); setIsMobileMenuOpen(false); }} className={`w-full text-start px-4 py-3 rounded-xl text-sm font-bold transition-all flex items-center gap-3 ${adminTab === 'companies' ? 'bg-primary/5 text-primary' : 'text-gray-600 hover:bg-gray-50'}`}><Building2 size={20} />{t.companies}</button>
                  <button onClick={() => { setAdminTab('tasks'); setIsMobileMenuOpen(false); }} className={`w-full text-start px-4 py-3 rounded-xl text-sm font-bold transition-all flex items-center gap-3 ${adminTab === 'tasks' ? 'bg-primary/5 text-primary' : 'text-gray-600 hover:bg-gray-50'}`}><ListTodo size={20} />{t.tasks}</button>
                  <button onClick={() => { setAdminTab('individuals'); setIsMobileMenuOpen(false); }} className={`w-full text-start px-4 py-3 rounded-xl text-sm font-bold transition-all flex items-center gap-3 ${adminTab === 'individuals' ? 'bg-primary/5 text-primary' : 'text-gray-600 hover:bg-gray-50'}`}><Users size={20} />{t.individuals}</button>
                  <button onClick={() => { setAdminTab('gov'); setIsMobileMenuOpen(false); }} className={`w-full text-start px-4 py-3 rounded-xl text-sm font-bold transition-all flex items-center gap-3 ${adminTab === 'gov' ? 'bg-primary/5 text-primary' : 'text-gray-600 hover:bg-gray-50'}`}><Globe size={20} />{t.govPlatforms}</button>
                  <button onClick={() => { setAdminTab('settings'); setIsMobileMenuOpen(false); }} className={`w-full text-start px-4 py-3 rounded-xl text-sm font-bold transition-all flex items-center gap-3 ${adminTab === 'settings' ? 'bg-primary/5 text-primary' : 'text-gray-600 hover:bg-gray-50'}`}><Settings size={20} />{t.settings}</button>
                </div>
              </div>
            )}
          </nav>
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {adminTab === 'dashboard' && (
              <div className="animate-in fade-in duration-300">
                <div className="mb-8"><div><h1 className="text-3xl font-bold text-gray-900 mb-2">{t.dashboard}</h1><p className="text-gray-500">{t.appDescription}</p></div></div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"><StatsCard title={t.totalCompanies} value={globalStats.totalCompanies} icon={Building} colorClass="text-gray-800" bgClass="bg-gray-200" onClick={() => setAdminTab('companies')} /><StatsCard title={t.activeServices} value={globalStats.totalGlobalServices} icon={FileCheck} colorClass="text-blue-600" bgClass="bg-blue-100" onClick={() => setAdminTab('companies')} /><StatsCard title={t.expiringSoon} value={globalStats.totalGlobalExpiring} icon={CalendarClock} colorClass="text-amber-600" bgClass="bg-amber-100" onClick={() => setAlertFilter(prev => prev === 'warning' ? 'all' : 'warning')} /><StatsCard title={t.expired} value={globalStats.totalGlobalExpired} icon={AlertTriangle} colorClass="text-red-600" bgClass="bg-red-100" onClick={() => setAlertFilter(prev => prev === 'expired' ? 'all' : 'expired')} /></div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"><div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50"><div className="flex items-center gap-3"><h3 className="font-bold text-gray-800 flex items-center gap-2"><AlertTriangle className="text-amber-500" size={20} />{t.systemAlerts}</h3>{alertFilter !== 'all' && (<button onClick={() => setAlertFilter('all')} className="text-xs bg-gray-200 hover:bg-gray-300 px-2 py-1 rounded text-gray-600 transition-colors flex items-center gap-1"><span>{alertFilter === 'expired' ? t.expired : t.expiringSoon}</span><span className="font-bold">x</span></button>)}</div><span className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded-full">{globalStats.allAlerts.filter(a => alertFilter === 'all' || a.type === alertFilter).length}</span></div><div className="divide-y divide-gray-100">{globalStats.allAlerts.filter(a => alertFilter === 'all' || a.type === alertFilter).length === 0 ? (<div className="p-8 text-center text-gray-400"><FileCheck size={48} className="mx-auto mb-3 text-green-100" /><p>{t.noAlerts}</p></div>) : (globalStats.allAlerts.filter(a => alertFilter === 'all' || a.type === alertFilter).map((alert, idx) => (<div key={idx} onClick={() => setSelectedCompanyId(alert.companyId)} className="p-4 hover:bg-gray-50 transition-colors cursor-pointer group flex items-center justify-between"><div className="flex items-center gap-4"><div className={`p-2 rounded-lg ${alert.type === 'expired' ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'}`}>{alert.type === 'expired' ? <AlertTriangle size={20} /> : <CalendarClock size={20} />}</div><div><h4 className="font-bold text-gray-800 group-hover:text-primary transition-colors">{alert.title}</h4><div className="flex items-center gap-2 text-sm text-gray-500 mt-0.5"><Building2 size={12} /><span>{alert.companyName}</span>{alert.category && <span className="bg-gray-100 px-1.5 rounded text-xs">{alert.category}</span>}</div></div></div><div className="text-start"><span className={`block font-bold text-sm ${alert.type === 'expired' ? 'text-red-600' : 'text-amber-600'}`}>{alert.type === 'expired' ? t.expired : t.expiringSoon}</span><span className="text-xs text-gray-400 font-mono" dir="ltr">{alert.endDate}</span></div><div className="rtl:rotate-180"><ArrowRight className="text-gray-300 group-hover:text-primary opacity-0 group-hover:opacity-100 transition-all transform ltr:group-hover:translate-x-1 rtl:group-hover:-translate-x-1" size={18} /></div></div>)))}</div></div>
              </div>
            )}
            {adminTab === 'companies' && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
                <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4"><div><h1 className="text-3xl font-bold text-gray-900 mb-2">{t.companiesTitle}</h1><p className="text-gray-500">{t.companiesSubtitle}</p></div><button onClick={() => { setNewCompany({}); setEditingCompanyId(null); setIsCompanyModalOpen(true); }} className="bg-gray-900 hover:bg-black text-white px-6 py-2.5 rounded-lg shadow-md flex items-center gap-2 transition-all font-medium"><UserPlus size={20} />{t.addCompany}</button></div>
                <div className="relative mb-6"><Search className="absolute right-3 ltr:right-auto ltr:left-3 top-3 text-gray-400 h-5 w-5" /><input type="text" placeholder={t.searchCompany} className="w-full pr-10 pl-4 ltr:pl-10 ltr:pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-gray-900 outline-none shadow-sm" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} /></div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">{filteredCompanies.map(company => (<CompanyCard key={company.id} company={company} onSelect={(c) => setSelectedCompanyId(c.id)} onDelete={handleDeleteCompany} onEdit={handleEditCompany} t={t} lang={lang} />))}{filteredCompanies.length === 0 && (<div className="col-span-full text-center py-12 text-gray-400 bg-white rounded-xl border border-dashed border-gray-300"><Users size={48} className="mx-auto mb-3 opacity-50" /><p>{t.noCompanies}</p></div>)}</div>
              </div>
            )}
            {adminTab === 'tasks' && (
              <TasksList
                tasks={tasks}
                companies={companies}
                onAddTask={() => { setNewTask({ priority: 'medium', status: 'pending' }); setEditingTaskId(null); setIsAddTaskModalOpen(true); }}
                onEditTask={handleEditTask}
                onDeleteTask={handleDeleteTask}
                onToggleStatus={handleToggleTaskStatus}
                t={t}
              />
            )}
            {adminTab === 'individuals' && (
              <IndividualsList
                individuals={individuals}
                onAdd={() => { setNewIndividual({}); setEditingIndividualId(null); setIsAddIndividualModalOpen(true); }}
                onEdit={handleEditIndividual}
                onDelete={handleDeleteIndividual}
                t={t}
              />
            )}
            {adminTab === 'gov' && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-300"><div className="mb-8"><h1 className="text-3xl font-bold text-gray-900 mb-2">{t.govPlatformsTitle}</h1><p className="text-gray-500">{t.govPlatformsSubtitle}</p></div><GovPlatformsGrid platforms={govPlatforms} isAdmin={true} onAdd={() => setIsAddGovPlatformModalOpen(true)} onDelete={handleDeleteGovPlatform} t={t} /></div>
            )}
            {adminTab === 'settings' && (
              <AdminSettings
                profile={adminProfile}
                onUpdateProfile={persistAdminProfile}
                nationalities={nationalities}
                categories={categories}
                activities={activities}
                authorities={authorities}
                onAddNationality={handleAddNationality}
                onDeleteNationality={handleDeleteNationality}
                onAddCategory={handleAddCategory}
                onDeleteCategory={handleDeleteCategory}
                onAddActivity={handleAddActivity}
                onDeleteActivity={handleDeleteActivity}
                onAddAuthority={handleAddAuthority}
                onDeleteAuthority={handleDeleteAuthority}
                t={t}
              />
            )}
          </main>
          {/* Admin Modals */}
          {isAddTaskModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
              <div className="bg-white rounded-2xl shadow-xl w-full max-w-md animate-in zoom-in-95 duration-200 overflow-hidden flex flex-col max-h-[90vh]">
                <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 flex-shrink-0">
                  <h3 className="font-bold text-lg text-gray-800">{editingTaskId ? t.editTask : t.addTask}</h3>
                  <button onClick={() => setIsAddTaskModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                    <X size={20} />
                  </button>
                </div>
                <form onSubmit={handleAddOrUpdateTask} className="p-6 space-y-4 overflow-y-auto">
                  {/* Name (FullName) */}
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">{t.fullNameLabel}</label>
                    <div className="relative">
                      <UserIcon className="absolute left-3 top-2.5 text-gray-400" size={18} />
                      <input type="text" className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all" value={newTask.fullName || ''} onChange={e => setNewTask({ ...newTask, fullName: e.target.value })} />
                    </div>
                  </div>

                  {/* ID Number */}
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">{t.idNumberLabel}</label>
                    <div className="relative">
                      <Fingerprint className="absolute left-3 top-2.5 text-gray-400" size={18} />
                      <input type="text" className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all font-mono" value={newTask.idNumber || ''} onChange={e => setNewTask({ ...newTask, idNumber: e.target.value })} />
                    </div>
                  </div>

                  {/* Contact Number */}
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">{t.contactNumberLabel}</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-2.5 text-gray-400" size={18} />
                      <input type="tel" className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all font-mono" value={newTask.contactNumber || ''} onChange={e => setNewTask({ ...newTask, contactNumber: e.target.value })} />
                    </div>
                  </div>

                  {/* Birth Date */}
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">{t.birthDateLabel}</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-2.5 text-gray-400" size={18} />
                      <input type="date" className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all" value={newTask.birthDate || ''} onChange={e => setNewTask({ ...newTask, birthDate: e.target.value })} />
                    </div>
                  </div>

                  {/* Social Status */}
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">{t.socialStatusLabel}</label>
                    <div className="relative">
                      <Heart className="absolute left-3 top-2.5 text-gray-400" size={18} />
                      <select
                        className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white transition-all appearance-none"
                        value={newTask.socialStatus || ''}
                        onChange={e => setNewTask({ ...newTask, socialStatus: e.target.value })}
                      >
                        <option value="">{t.selectSocialStatus}</option>
                        <option value="single">{t.socialStatusSingle}</option>
                        <option value="married">{t.socialStatusMarried}</option>
                        <option value="divorced">{t.socialStatusDivorced}</option>
                        <option value="widowed">{t.socialStatusWidowed}</option>
                      </select>
                      <ChevronDown className="absolute right-3 top-3 text-gray-400 pointer-events-none" size={14} />
                    </div>
                  </div>

                  {/* National Address */}
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">{t.nationalAddressLabel}</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-2.5 text-gray-400" size={18} />
                      <input type="text" className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all" value={newTask.nationalAddress || ''} onChange={e => setNewTask({ ...newTask, nationalAddress: e.target.value })} />
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">{t.email}</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-2.5 text-gray-400" size={18} />
                      <input type="email" className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all text-end" value={newTask.email || ''} onChange={e => setNewTask({ ...newTask, email: e.target.value })} />
                    </div>
                  </div>

                  <div className="border-t border-gray-100 pt-4">
                    <label className="block text-sm text-gray-600 mb-1 font-bold">{t.taskTitleLabel}</label>
                    <input type="text" required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all" value={newTask.title || ''} onChange={e => setNewTask({ ...newTask, title: e.target.value })} />
                  </div>

                  <div>
                    <label className="block text-sm text-gray-600 mb-1 font-bold">{t.taskDescLabel}</label>
                    <textarea className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none h-24 resize-none transition-all" value={newTask.description || ''} onChange={e => setNewTask({ ...newTask, description: e.target.value })} />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-gray-600 mb-1 font-bold">{t.dueDateLabel}</label>
                      <input type="date" required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all" value={newTask.dueDate || ''} onChange={e => setNewTask({ ...newTask, dueDate: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1 font-bold">{t.taskPriority}</label>
                      <select
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white transition-all"
                        value={newTask.priority || 'medium'}
                        onChange={e => setNewTask({ ...newTask, priority: e.target.value as any })}
                      >
                        <option value="low">{t.priorityLow}</option>
                        <option value="medium">{t.priorityMedium}</option>
                        <option value="high">{t.priorityHigh}</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm text-gray-600 mb-1 font-bold">{t.relatedCompany}</label>
                    <div className="relative">
                      <select
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white transition-all appearance-none"
                        value={newTask.companyId || ''}
                        onChange={e => setNewTask({ ...newTask, companyId: e.target.value })}
                      >
                        <option value="">{t.optional}...</option>
                        {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                      <ChevronDown className="absolute right-3 top-3 text-gray-400 pointer-events-none" size={14} />
                    </div>
                  </div>

                  <button type="submit" className="w-full bg-gray-900 text-white py-3 rounded-lg font-bold hover:bg-black transition-all shadow-lg mt-4 flex-shrink-0">
                    {t.save}
                  </button>
                </form>
              </div>
            </div>
          )}
          {isAddIndividualModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
              <div className="bg-white rounded-2xl shadow-xl w-full max-w-md animate-in zoom-in-95 duration-200 overflow-hidden flex flex-col max-h-[90vh]">
                <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 flex-shrink-0">
                  <h3 className="font-bold text-lg text-gray-800">{editingIndividualId ? t.editIndividual : t.addIndividual}</h3>
                  <button onClick={() => setIsAddIndividualModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                    <X size={20} />
                  </button>
                </div>
                <form onSubmit={handleAddOrUpdateIndividual} className="p-6 space-y-4 overflow-y-auto">
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">{t.fullNameLabel}</label>
                    <div className="relative">
                      <UserIcon className="absolute left-3 top-2.5 text-gray-400" size={18} />
                      <input type="text" className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all" value={newIndividual.fullName || ''} onChange={e => setNewIndividual({ ...newIndividual, fullName: e.target.value })} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">{t.idNumberLabel}</label>
                    <div className="relative">
                      <Fingerprint className="absolute left-3 top-2.5 text-gray-400" size={18} />
                      <input type="text" className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all font-mono" value={newIndividual.idNumber || ''} onChange={e => setNewIndividual({ ...newIndividual, idNumber: e.target.value })} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">{t.contactNumberLabel}</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-2.5 text-gray-400" size={18} />
                      <input type="tel" className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all font-mono" value={newIndividual.contactNumber || ''} onChange={e => setNewIndividual({ ...newIndividual, contactNumber: e.target.value })} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">{t.birthDateLabel}</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-2.5 text-gray-400" size={18} />
                      <input type="date" className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all" value={newIndividual.birthDate || ''} onChange={e => setNewIndividual({ ...newIndividual, birthDate: e.target.value })} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">{t.socialStatusLabel}</label>
                    <div className="relative">
                      <Heart className="absolute left-3 top-2.5 text-gray-400" size={18} />
                      <select
                        className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white transition-all appearance-none"
                        value={newIndividual.socialStatus || ''}
                        onChange={e => setNewIndividual({ ...newIndividual, socialStatus: e.target.value })}
                      >
                        <option value="">{t.selectSocialStatus}</option>
                        <option value="single">{t.socialStatusSingle}</option>
                        <option value="married">{t.socialStatusMarried}</option>
                        <option value="divorced">{t.socialStatusDivorced}</option>
                        <option value="widowed">{t.socialStatusWidowed}</option>
                      </select>
                      <ChevronDown className="absolute right-3 top-3 text-gray-400 pointer-events-none" size={14} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">{t.nationalAddressLabel}</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-2.5 text-gray-400" size={18} />
                      <input type="text" className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all" value={newIndividual.nationalAddress || ''} onChange={e => setNewIndividual({ ...newIndividual, nationalAddress: e.target.value })} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">{t.email}</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-2.5 text-gray-400" size={18} />
                      <input type="email" className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all text-end" value={newIndividual.email || ''} onChange={e => setNewIndividual({ ...newIndividual, email: e.target.value })} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">{t.notesLabel}</label>
                    <textarea className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none h-24 resize-none transition-all" value={newIndividual.notes || ''} onChange={e => setNewIndividual({ ...newIndividual, notes: e.target.value })}></textarea>
                  </div>
                  <button type="submit" className="w-full bg-gray-900 text-white py-3 rounded-lg font-bold hover:bg-black transition-all shadow-lg mt-4 flex-shrink-0">
                    {t.save}
                  </button>
                </form>
              </div>
            </div>
          )}
          {isCompanyModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
              <div className="bg-white rounded-2xl shadow-xl w-full max-w-md animate-in zoom-in-95 duration-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                  <h3 className="font-bold text-lg text-gray-800">{editingCompanyId ? t.editCompany : t.addCompany}</h3>
                  <button onClick={closeCompanyModal} className="text-gray-400 hover:text-gray-600 transition-colors">
                    <X size={20} />
                  </button>
                </div>
                <form onSubmit={handleAddOrUpdateCompany} className="p-6 space-y-4">
                  {/* Facility Name */}
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">{t.companyName}</label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-2.5 text-gray-400" size={20} />
                      <input type="text" required className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all" value={newCompany.name || ''} onChange={e => setNewCompany({ ...newCompany, name: e.target.value })} />
                    </div>
                  </div>

                  {/* Owner Name */}
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">{t.ownerName}</label>
                    <div className="relative">
                      <UserIcon className="absolute left-3 top-2.5 text-gray-400" size={20} />
                      <input type="text" className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all" value={newCompany.ownerName || ''} onChange={e => setNewCompany({ ...newCompany, ownerName: e.target.value })} />
                    </div>
                  </div>

                  {/* Mobile Number */}
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">{t.mobileNumber}</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-2.5 text-gray-400" size={20} />
                      <input type="tel" className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all" value={newCompany.mobileNumber || ''} onChange={e => setNewCompany({ ...newCompany, mobileNumber: e.target.value })} />
                    </div>
                  </div>

                  {/* Facility Activity */}
                  <div>
                    <MultiSelect
                      label={t.activityLabel}
                      options={activities}
                      selected={newCompany.activities || []}
                      onChange={(selected) => setNewCompany({ ...newCompany, activities: selected })}
                      placeholder={t.selectActivity}
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">{t.email}</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-2.5 text-gray-400" size={20} />
                      <input type="email" className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all text-end" value={newCompany.email || ''} onChange={e => setNewCompany({ ...newCompany, email: e.target.value })} placeholder="admin@company.com" />
                    </div>
                  </div>

                  <div className="border-t border-gray-200 pt-4 mt-2">
                    <h4 className="text-xs font-bold text-gray-500 uppercase mb-3">{t.loginCredentials}</h4>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm text-gray-600 mb-1">{t.username}</label>
                        <input type="text" required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none font-mono text-sm transition-all" value={newCompany.username || ''} onChange={e => setNewCompany({ ...newCompany, username: e.target.value })} />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-600 mb-1">{t.password}</label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-2.5 text-gray-400" size={18} />
                          <input type="text" className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none font-mono text-sm transition-all text-end" value={newCompany.password || ''} onChange={e => setNewCompany({ ...newCompany, password: e.target.value })} placeholder="Default: 123456" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <button type="submit" className="w-full bg-gray-900 text-white py-3 rounded-lg font-bold hover:bg-black transition-all active:scale-95 shadow-lg mt-4">
                    {t.save}
                  </button>
                </form>
              </div>
            </div>
          )}
          {isAddGovPlatformModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"><div className="bg-white rounded-2xl shadow-xl w-full max-w-md animate-in zoom-in-95 duration-200"><div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center"><h3 className="font-bold text-lg text-gray-800">{t.addPlatform}</h3><button onClick={() => setIsAddGovPlatformModalOpen(false)}><Plus className="rotate-45 text-gray-400" /></button></div><form onSubmit={handleAddGovPlatform} className="p-6 space-y-4"><div><label className="block text-sm font-medium text-gray-700 mb-1">{t.serviceName}</label><input type="text" required className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary" value={newGovPlatform.name || ''} onChange={e => setNewGovPlatform({ ...newGovPlatform, name: e.target.value })} /></div><div><label className="block text-sm font-medium text-gray-700 mb-1">{t.platformUrl}</label><div className="relative"><LinkIcon className="absolute right-3 ltr:right-auto ltr:left-3 top-2.5 text-gray-400" size={18} /><input type="url" required className="w-full pr-10 pl-3 ltr:pl-10 ltr:pr-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary" placeholder="https://..." value={newGovPlatform.url || ''} onChange={e => setNewGovPlatform({ ...newGovPlatform, url: e.target.value })} /></div></div><div><label className="block text-sm font-medium text-gray-700 mb-1">{t.platformDesc}</label><input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary" value={newGovPlatform.description || ''} onChange={e => setNewGovPlatform({ ...newGovPlatform, description: e.target.value })} /></div><button type="submit" className="w-full bg-gray-900 text-white py-2.5 rounded-lg font-bold hover:bg-black mt-2">{t.save}</button></form></div></div>
          )}
        </div>
      ) : (
        companies.length === 0 ? (
          <div className="min-h-screen bg-gray-50 flex flex-col">
            <nav className="bg-white border-b border-gray-200 sticky top-0 z-30">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><div className="flex justify-between h-16"><div className="flex items-center gap-3"><div className="bg-primary text-white p-2 rounded-lg"><LayoutDashboard size={24} /></div><div><span className="text-xl font-bold text-gray-800 tracking-tight block leading-tight">{t.appName}</span></div></div><div className="flex items-center gap-4"><LanguageToggle /><button onClick={handleLogout} className="text-gray-500 hover:text-red-600 text-xs font-bold border border-gray-200 px-3 py-1.5 rounded-full bg-gray-50">{t.logout}</button></div></div></div>
            </nav>
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-500">
              <div className="bg-white p-8 rounded-2xl shadow-xl max-w-lg w-full">
                <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6 text-blue-600">
                  <Building2 size={40} />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-3">{t.welcome}, {session.name}</h2>
                <p className="text-gray-500 mb-8">{t.noCompanies}</p>

                <button
                  onClick={() => { setNewCompany({}); setEditingCompanyId(null); setIsCompanyModalOpen(true); }}
                  className="w-full bg-primary hover:bg-teal-800 text-white py-3 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
                >
                  <Plus size={24} />
                  {t.addCompany}
                </button>
              </div>
            </div>
            {/* Reuse Company Modal */}
            {isCompanyModalOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                <div className="bg-white rounded-2xl shadow-xl w-full max-w-md animate-in zoom-in-95 duration-200 overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                    <h3 className="font-bold text-lg text-gray-800">{editingCompanyId ? t.editCompany : t.addCompany}</h3>
                    <button onClick={closeCompanyModal} className="text-gray-400 hover:text-gray-600 transition-colors">
                      <X size={20} />
                    </button>
                  </div>
                  <form onSubmit={handleAddOrUpdateCompany} className="p-6 space-y-4">
                    {/* Facility Name */}
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">{t.companyName}</label>
                      <div className="relative">
                        <Building2 className="absolute left-3 top-2.5 text-gray-400" size={20} />
                        <input type="text" required className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all" value={newCompany.name || ''} onChange={e => setNewCompany({ ...newCompany, name: e.target.value })} />
                      </div>
                    </div>

                    {/* Owner Name */}
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">{t.ownerName}</label>
                      <div className="relative">
                        <UserIcon className="absolute left-3 top-2.5 text-gray-400" size={20} />
                        <input type="text" className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all" value={newCompany.ownerName || ''} onChange={e => setNewCompany({ ...newCompany, ownerName: e.target.value })} />
                      </div>
                    </div>

                    {/* Mobile Number */}
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">{t.mobileNumber}</label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-2.5 text-gray-400" size={20} />
                        <input type="tel" className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all" value={newCompany.mobileNumber || ''} onChange={e => setNewCompany({ ...newCompany, mobileNumber: e.target.value })} />
                      </div>
                    </div>

                    {/* Facility Activity */}
                    <div>
                      <MultiSelect
                        label={t.activityLabel}
                        options={activities}
                        selected={newCompany.activities || []}
                        onChange={(selected) => setNewCompany({ ...newCompany, activities: selected })}
                        placeholder={t.selectActivity}
                      />
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">{t.email}</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-2.5 text-gray-400" size={20} />
                        <input type="email" className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all text-end" value={newCompany.email || ''} onChange={e => setNewCompany({ ...newCompany, email: e.target.value })} />
                      </div>
                    </div>

                    {/* Credentials Input Removed for Standard Users - They are already logged in */}

                    <button type="submit" className="w-full bg-gray-900 text-white py-3 rounded-lg font-bold hover:bg-black transition-all active:scale-95 shadow-lg mt-4">
                      {t.save}
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        ) : (
          <>
            <nav className="bg-white border-b border-gray-200 sticky top-0 z-30">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><div className="flex justify-between h-16"><div className="flex items-center gap-3">{session.role === 'admin' && (<button onClick={() => setSelectedCompanyId(null)} className="me-2 text-gray-500 hover:text-gray-900 p-1 hover:bg-gray-100 rounded-full transition-colors" title={t.back}>{lang === 'ar' || lang === 'ur' ? <ArrowRight /> : <ArrowLeft />}</button>)}<div className="bg-primary text-white p-2 rounded-lg"><LayoutDashboard size={24} /></div><div><span className="text-xl font-bold text-gray-800 tracking-tight block leading-tight">{t.appName}</span>{activeCompany && <span className="text-xs text-gray-500">{activeCompany.name}</span>}</div></div><div className="flex items-center gap-4"><LanguageToggle /><div className="relative"><Bell className="text-gray-500 hover:text-gray-700 cursor-pointer" size={24} />{expiringSoon > 0 && (<span className="absolute -top-1 -right-1 ltr:right-auto ltr:left-0 pr-3 ltr:pr-0 ltr:pl-3 bg-red-500 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full animate-pulse">{expiringSoon}</span>)}</div><button onClick={handleLogout} className="text-gray-500 hover:text-red-600 text-xs font-bold border border-gray-200 px-3 py-1.5 rounded-full bg-gray-50">{t.logout}</button></div></div></div>
            </nav>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-300">
              <div className="mb-8"><h1 className="text-3xl font-bold text-gray-900 mb-2">{activeCompany ? activeCompany.name : t.dashboard}</h1><p className="text-gray-500">{isReadOnly ? t.appDescription : t.companiesSubtitle}</p></div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"><StatsCard title={t.totalPlatforms} value={totalServices} icon={Building2} colorClass="text-blue-600" bgClass="bg-blue-100" onClick={() => setCompanyTab('services')} /><StatsCard title={t.totalEmployees} value={employees.length} icon={Users} colorClass="text-purple-600" bgClass="bg-purple-100" onClick={() => setCompanyTab('employees')} /><StatsCard title={t.expiringSoon} value={expiringSoon} icon={CalendarClock} colorClass="text-amber-600" bgClass="bg-amber-100" onClick={() => setCompanyTab('services')} /><StatsCard title={t.expired} value={expired} icon={AlertTriangle} colorClass="text-red-600" bgClass="bg-red-100" onClick={() => setCompanyTab('services')} /></div>

              <div className="flex border-b border-gray-200 mb-6 overflow-x-auto"><button onClick={() => setCompanyTab('services')} className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 flex items-center gap-2 whitespace-nowrap ${companyTab === 'services' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-700'}`}><LayoutDashboard size={18} />{t.servicesTab}</button><button onClick={() => setCompanyTab('employees')} className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 flex items-center gap-2 whitespace-nowrap ${companyTab === 'employees' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-700'}`}><Users size={18} />{t.employeesTab}</button><button onClick={() => setCompanyTab('violations')} className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 flex items-center gap-2 whitespace-nowrap ${companyTab === 'violations' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-700'}`}><ShieldAlert size={18} />{t.violationsTab}</button><button onClick={() => setCompanyTab('invoices')} className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 flex items-center gap-2 whitespace-nowrap ${companyTab === 'invoices' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-700'}`}><FileText size={18} />{t.invoices}</button><button onClick={() => setCompanyTab('appointments')} className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 flex items-center gap-2 whitespace-nowrap ${companyTab === 'appointments' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-700'}`}><Calendar size={18} />{t.appointmentsTab}</button></div>

              {companyTab !== 'gov' && companyTab !== 'appointments' && (
                <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4"><div className="flex items-center gap-4 w-full md:w-auto flex-1"><div className="relative w-full md:max-w-md"><div className="absolute inset-y-0 right-0 ltr:right-auto ltr:left-0 pr-3 ltr:pr-0 ltr:pl-3 flex items-center pointer-events-none"><Search className="h-5 w-5 text-gray-400" /></div><input type="text" className="block w-full pr-10 pl-3 ltr:pl-10 ltr:pr-3 py-2.5 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary sm:text-sm shadow-sm transition-all" placeholder={t.search} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div>{companyTab === 'services' && (<div className="flex items-center bg-white border border-gray-300 rounded-lg p-1 shadow-sm"><button onClick={() => setViewMode('list')} className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-gray-100 text-primary shadow-sm' : 'text-gray-400 hover:text-gray-600'}`} title="List"><List size={20} /></button><button onClick={() => setViewMode('grid')} className={`p-1.5 rounded-md transition-all ${viewMode === 'grid' ? 'bg-gray-100 text-primary shadow-sm' : 'text-gray-400 hover:text-gray-600'}`} title="Grid"><LayoutGrid size={20} /></button></div>)}</div>{!isReadOnly && (<button onClick={companyTab === 'services' ? openAddServiceModal : companyTab === 'employees' ? () => setIsAddEmployeeModalOpen(true) : companyTab === 'invoices' ? () => { setNewInvoice({}); setEditingInvoiceId(null); setIsAddInvoiceModalOpen(true); } : () => { setNewViolation({}); setEditingViolationId(null); setIsAddViolationModalOpen(true); }} className="w-full md:w-auto flex items-center justify-center gap-2 bg-primary hover:bg-teal-800 text-white px-6 py-2.5 rounded-lg shadow-md transition-all hover:shadow-lg font-medium"><Plus size={20} />{companyTab === 'services' ? t.addService : companyTab === 'employees' ? t.addEmployee : companyTab === 'invoices' ? t.addInvoice : t.addViolation}</button>)}</div>
              )}

              {companyTab === 'services' ? (<div className={viewMode === 'grid' ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" : "space-y-6"}>{filteredServices.length > 0 ? (filteredServices.map(service => (<ServiceCard key={service.id} service={service} viewMode={viewMode} readOnly={isReadOnly} onAddSubItem={openAddItemModal} onDeleteService={handleDeleteService} onDeleteSubItem={handleDeleteSubItem} onEditService={openEditServiceModal} onEditSubItem={openEditItemModal} t={t} />))) : (<div className="col-span-full text-center py-12 bg-white rounded-xl border border-dashed border-gray-300"><div className="mx-auto h-12 w-12 text-gray-400 mb-3"><Briefcase /></div><h3 className="text-lg font-medium text-gray-900">{t.noServices}</h3>{!isReadOnly && <p className="text-gray-500">{t.addServicesDesc}</p>}</div>)}</div>) : companyTab === 'employees' ? (<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">{filteredEmployees.length > 0 ? (filteredEmployees.map(employee => (<EmployeeCard key={employee.id} employee={employee} readOnly={isReadOnly} onDeleteEmployee={handleDeleteEmployee} onAddDocument={(id) => { setEmployeeIdForDoc(id); setIsAddEmployeeDocModalOpen(true); }} onDeleteDocument={handleDeleteEmployeeDocument} t={t} />))) : (<div className="col-span-full text-center py-12 bg-white rounded-xl border border-dashed border-gray-300"><div className="mx-auto h-12 w-12 text-gray-400 mb-3"><Users /></div><h3 className="text-lg font-medium text-gray-900">{t.noEmployees}</h3>{!isReadOnly && <p className="text-gray-500">{t.addEmployeesDesc}</p>}</div>)}</div>) : companyTab === 'violations' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredViolations.length > 0 ? (
                    filteredViolations.map(violation => (
                      <ViolationCard
                        key={violation.id}
                        violation={violation}
                        readOnly={isReadOnly}
                        onDelete={handleDeleteViolation}
                        onEdit={handleEditViolation}
                        t={t}
                      />
                    ))
                  ) : (
                    <div className="col-span-full text-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
                      <div className="mx-auto h-12 w-12 text-gray-400 mb-3"><ShieldAlert size={32} /></div>
                      <h3 className="text-lg font-medium text-gray-900">{t.noViolations}</h3>
                    </div>
                  )}
                </div>
              ) : companyTab === 'invoices' ? (
                <InvoicesList
                  company={activeCompany}
                  invoices={activeCompany.invoices || []}
                  onAdd={() => setIsAddInvoiceModalOpen(true)}
                  onEdit={handleEditInvoice}
                  onDelete={handleDeleteInvoice}
                  t={t}
                  lang={lang}
                />
              ) : companyTab === 'appointments' ? (<AppointmentsList appointments={appointments} role={session.role} onAddAppointment={!isReadOnly ? () => setIsAddAppointmentModalOpen(true) : undefined} onUpdateStatus={handleUpdateAppointmentStatus} onDeleteAppointment={!isReadOnly ? handleDeleteAppointment : undefined} t={t} />) : null}
            </main>

            {activeNotification && (<AppointmentNotificationModal appointment={activeNotification} onClose={() => setActiveNotification(null)} onViewDetails={() => { setCompanyTab('appointments'); setActiveNotification(null); }} onUpdateStatus={handleUpdateAppointmentStatus} t={t} lang={lang} />)}

            {isAddAppointmentModalOpen && !isReadOnly && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"><div className="bg-white rounded-2xl shadow-xl w-full max-w-md animate-in zoom-in-95 duration-200"><div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center"><h3 className="font-bold text-lg text-gray-800">{t.scheduleAppointment}</h3><button onClick={() => setIsAddAppointmentModalOpen(false)}><Plus className="rotate-45 text-gray-400" /></button></div><form onSubmit={handleAddAppointment} className="p-6 space-y-4"><div><label className="block text-sm font-medium text-gray-700 mb-1">{t.appointmentTitle}</label><input type="text" required className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary" value={newAppointment.title || ''} onChange={e => setNewAppointment({ ...newAppointment, title: e.target.value })} placeholder="e.g. Annual Audit" /></div><div className="grid grid-cols-2 gap-4"><div><label className="block text-sm font-medium text-gray-700 mb-1">{t.appointmentDate}</label><input type="date" required className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary" value={newAppointment.date || ''} onChange={e => setNewAppointment({ ...newAppointment, date: e.target.value })} /></div><div><label className="block text-sm font-medium text-gray-700 mb-1">{t.appointmentTime}</label><input type="time" required className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary" value={newAppointment.time || ''} onChange={e => setNewAppointment({ ...newAppointment, time: e.target.value })} /></div></div><div><label className="block text-sm font-medium text-gray-700 mb-1">{t.appointmentNotes}</label><textarea className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary h-24 resize-none" value={newAppointment.notes || ''} onChange={e => setNewAppointment({ ...newAppointment, notes: e.target.value })} /></div><button type="submit" className="w-full bg-gray-900 text-white py-2.5 rounded-lg font-bold hover:bg-black mt-2">{t.save}</button></form></div></div>
            )}

            {isAddServiceModalOpen && !isReadOnly && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm transition-opacity"><div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200 max-h-[90vh] overflow-y-auto"><div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 sticky top-0 z-10"><h3 className="text-lg font-bold text-gray-800">{editingServiceId ? t.editService : t.addService}</h3><button onClick={closeServiceModal} className="text-gray-400 hover:text-gray-600"><Plus size={24} className="rotate-45" /></button></div><form onSubmit={handleAddOrUpdateService} className="p-6 space-y-4"><div className="bg-blue-50 border border-blue-100 rounded-lg p-4"><label className="flex flex-col items-center justify-center w-full h-24 border-2 border-blue-300 border-dashed rounded-lg cursor-pointer bg-white hover:bg-blue-50 transition-colors"><div className="flex flex-col items-center justify-center pt-2 pb-3 text-center">{isAnalyzing ? (<div className="flex flex-col items-center text-blue-600"><Loader2 className="animate-spin mb-1" size={20} /><p className="text-xs font-medium">{t.analyzing}</p></div>) : (<><Sparkles size={20} className="text-blue-500 mb-1" /><p className="text-xs text-gray-500">{t.uploadHint} ({t.optional})</p></>)}</div><input type="file" className="hidden" accept=".pdf,.png,.jpg,.jpeg" onChange={(e) => { if (e.target.files?.[0]) { handleFileAnalysis(e.target.files[0], setNewServiceFile, setNewService); } }} /></label>{newServiceFile && !isAnalyzing && (<div className="mt-2 text-xs text-green-600 flex items-center gap-1 font-medium"><FileCheck size={12} />{t.fileSelected}: {newServiceFile.name}</div>)}</div><div className="flex items-center gap-4"><div className="flex-shrink-0"><label className="w-14 h-14 flex items-center justify-center border-2 border-gray-300 border-dashed rounded-lg cursor-pointer hover:border-primary hover:bg-gray-50 transition-colors overflow-hidden">{newServiceLogo ? (<img src={URL.createObjectURL(newServiceLogo)} alt="Logo Preview" className="w-full h-full object-cover" />) : (<ImagePlus size={20} className="text-gray-400" />)}<input type="file" className="hidden" accept="image/*" onChange={(e) => e.target.files?.[0] && setNewServiceLogo(e.target.files[0])} /></label></div><div className="flex-1"><p className="text-sm font-medium text-gray-700">{t.platformLogo}</p><p className="text-xs text-gray-500">{t.optional}</p></div></div><div><label className="block text-sm font-medium text-gray-700 mb-1">{t.serviceName}</label><input type="text" required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all" value={newService.name || ''} onChange={e => setNewService({ ...newService, name: e.target.value })} /></div><div><label className="block text-sm font-medium text-gray-700 mb-1">{t.category}</label><select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none bg-white" value={newService.category || ''} onChange={e => setNewService({ ...newService, category: e.target.value })}><option value="">...</option>{categories.map((cat, idx) => (<option key={idx} value={cat}>{cat}</option>))}</select></div><div className="grid grid-cols-2 gap-4"><div><label className="block text-sm font-medium text-gray-700 mb-1">{t.startDate}</label><input type="date" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none" value={newService.startDate || ''} onChange={e => setNewService({ ...newService, startDate: e.target.value })} /></div><div><label className="block text-sm font-medium text-gray-700 mb-1">{t.endDate}</label><input type="date" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none" value={newService.endDate || ''} onChange={e => setNewService({ ...newService, endDate: e.target.value })} /></div><div><label className="block text-sm font-medium text-gray-700 mb-1">{t.dueDate}</label><input type="date" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none" value={newService.dueDate || ''} onChange={e => setNewService({ ...newService, dueDate: e.target.value })} /></div></div><div className="pt-4 flex gap-3"><button type="button" onClick={closeServiceModal} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium">{t.cancel}</button><button type="submit" className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-teal-800 font-medium shadow-sm">{t.save}</button></div></form></div></div>
            )}

            {isAddItemModalOpen && !isReadOnly && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm transition-opacity"><div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200"><div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 sticky top-0 z-10"><h3 className="font-bold text-lg text-gray-800">{editingItemId ? t.editService : t.addSubItem}</h3><button onClick={closeItemModal} className="text-gray-400 hover:text-gray-600"><Plus size={24} className="rotate-45" /></button></div><form onSubmit={handleAddOrUpdateItem} className="p-6 space-y-4"><div className="bg-blue-50 border border-blue-100 rounded-lg p-4 mb-4"><label className="flex flex-col items-center justify-center w-full h-32 border-2 border-blue-300 border-dashed rounded-lg cursor-pointer bg-white hover:bg-blue-50 transition-colors"><div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">{isAnalyzing ? (<div className="flex flex-col items-center text-blue-600"><Loader2 className="animate-spin mb-2" size={24} /><p className="text-sm font-medium">{t.aiAnalysis}</p></div>) : (<><div className="bg-blue-100 p-2 rounded-full text-blue-600 mb-2"><Sparkles size={20} /></div><p className="mb-1 text-sm text-gray-500"><span className="font-semibold text-blue-600">{t.uploadHint}</span></p><p className="text-xs text-gray-400">PDF, PNG, JPG</p></>)}</div><input type="file" className="hidden" accept=".pdf,.png,.jpg,.jpeg" onChange={(e) => { if (e.target.files?.[0]) { handleFileAnalysis(e.target.files[0], setNewItemFile, setNewItem); } }} /></label>{newItemFile && !isAnalyzing && (<div className="mt-2 text-xs text-green-600 flex items-center gap-1 font-medium"><FileCheck size={12} />{t.fileSelected}: {newItemFile.name}</div>)}</div><div><label className="block text-sm font-medium text-gray-700 mb-1">{t.subItemName}</label><input type="text" required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all" value={newItem.name || ''} onChange={e => setNewItem({ ...newItem, name: e.target.value })} /></div><div className="grid grid-cols-2 gap-4"><div><label className="block text-sm font-medium text-gray-700 mb-1">{t.startDate}</label><input type="date" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none" value={newItem.startDate || ''} onChange={e => setNewItem({ ...newItem, startDate: e.target.value })} /></div><div><label className="block text-sm font-medium text-gray-700 mb-1">{t.endDate}</label><input type="date" required className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none" value={newItem.endDate || ''} onChange={e => setNewItem({ ...newItem, endDate: e.target.value })} /></div></div><div className="pt-4 flex gap-3"><button type="button" onClick={closeItemModal} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium">{t.cancel}</button><button type="submit" className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-teal-800 font-medium shadow-sm">{t.save}</button></div></form></div></div>
            )}

            {isAddEmployeeModalOpen && !isReadOnly && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"><div className="bg-white rounded-2xl shadow-xl w-full max-w-md animate-in zoom-in-95 duration-200"><div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 sticky top-0 z-10"><h3 className="font-bold text-lg text-gray-800">{t.addEmployee}</h3><button onClick={() => setIsAddEmployeeModalOpen(false)}><Plus className="rotate-45 text-gray-400" /></button></div><form onSubmit={handleAddEmployee} className="p-6 space-y-4"><div><label className="block text-sm font-medium text-gray-700 mb-1">{t.employeeName}</label><div className="relative"><UserIcon className="absolute right-3 ltr:right-auto ltr:left-3 top-2.5 text-gray-400" size={18} /><input type="text" required className="w-full pr-10 pl-3 ltr:pl-10 ltr:pr-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary" value={newEmployee.name || ''} onChange={e => setNewEmployee({ ...newEmployee, name: e.target.value })} /></div></div><div><label className="block text-sm font-medium text-gray-700 mb-1">{t.jobTitle}</label><div className="relative"><Briefcase className="absolute right-3 ltr:right-auto ltr:left-3 top-2.5 text-gray-400" size={18} /><input type="text" className="w-full pr-10 pl-3 ltr:pl-10 ltr:pr-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary" value={newEmployee.jobTitle || ''} onChange={e => setNewEmployee({ ...newEmployee, jobTitle: e.target.value })} /></div></div><div><label className="block text-sm font-medium text-gray-700 mb-1">{t.nationality}</label><div className="relative"><Flag className="absolute right-3 ltr:right-auto ltr:left-3 top-2.5 text-gray-400" size={18} />{nationalities.length > 0 ? (<select className="w-full pr-10 pl-3 ltr:pl-10 ltr:pr-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary bg-white appearance-none" value={newEmployee.nationality || ''} onChange={e => setNewEmployee({ ...newEmployee, nationality: e.target.value })}><option value="">{t.selectNationality}...</option>{nationalities.map((nat, idx) => (<option key={idx} value={nat}>{nat}</option>))}</select>) : (<input type="text" className="w-full pr-10 pl-3 ltr:pl-10 ltr:pr-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary" value={newEmployee.nationality || ''} onChange={e => setNewEmployee({ ...newEmployee, nationality: e.target.value })} />)}</div></div><div><label className="block text-sm font-medium text-gray-700 mb-1">{t.salaryAmount}</label><div className="relative"><CircleDollarSign className="absolute right-3 ltr:right-auto ltr:left-3 top-2.5 text-gray-400" size={18} /><input type="number" step="any" className="w-full pr-10 pl-3 ltr:pl-10 ltr:pr-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary" value={newEmployee.salaryAmount || ''} onChange={e => setNewEmployee({ ...newEmployee, salaryAmount: e.target.value ? Number(e.target.value) : undefined })} placeholder="0.00" /></div></div><button type="submit" className="w-full bg-primary text-white py-2.5 rounded-lg font-bold hover:bg-teal-800 mt-2">{t.save}</button></form></div></div>
            )}

            {isAddEmployeeDocModalOpen && !isReadOnly && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"><div className="bg-white rounded-2xl shadow-xl w-full max-w-lg animate-in zoom-in-95 duration-200"><div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 sticky top-0 z-10"><h3 className="font-bold text-lg text-gray-800">{t.addDocument}</h3><button onClick={() => setIsAddEmployeeDocModalOpen(false)}><Plus className="rotate-45 text-gray-400" /></button></div><form onSubmit={handleAddEmployeeDocument} className="p-6 space-y-4"><div className="bg-blue-50 border border-blue-100 rounded-lg p-4"><label className="flex items-center gap-3 cursor-pointer"><div className="bg-white p-2 rounded-full shadow-sm text-blue-600">{isAnalyzing ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}</div><div className="flex-1"><p className="font-medium text-blue-900 text-sm">{newEmployeeDocFile ? t.fileSelected : t.uploadHint}</p><p className="text-xs text-blue-600">{newEmployeeDocFile ? newEmployeeDocFile.name : ''}</p></div><input type="file" className="hidden" accept="image/*,.pdf" onChange={(e) => { if (e.target.files?.[0]) handleFileAnalysis(e.target.files[0], setNewEmployeeDocFile, setNewEmployeeDoc); }} /></label></div><div className="grid grid-cols-2 gap-4"><div className="col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">{t.docType}</label><select className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none bg-white" value={newEmployeeDoc.type || 'other'} onChange={(e) => { const type = e.target.value as any; setNewEmployeeDoc({ ...newEmployeeDoc, type, name: t.docTypes[type] }); }}><option value="iqama">{t.docTypes.iqama}</option><option value="passport">{t.docTypes.passport}</option><option value="contract">{t.docTypes.contract}</option><option value="medical">{t.docTypes.medical}</option><option value="license">{t.docTypes.license}</option><option value="other">{t.docTypes.other}</option></select></div><div><label className="block text-sm font-medium text-gray-700 mb-1">{t.docNumber}</label><input type="text" required className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none" value={newEmployeeDoc.number || ''} onChange={e => { const val = e.target.value.replace(/\D/g, ''); setNewEmployeeDoc({ ...newEmployeeDoc, number: val }); }} placeholder="1234..." /></div><div><label className="block text-sm font-medium text-gray-700 mb-1">{t.docName}</label><input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none" value={newEmployeeDoc.name || ''} onChange={e => setNewEmployeeDoc({ ...newEmployeeDoc, name: e.target.value })} /></div><div><label className="block text-sm font-medium text-gray-700 mb-1">{t.issueDate}</label><input type="date" className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none" value={newEmployeeDoc.startDate || ''} onChange={e => setNewEmployeeDoc({ ...newEmployeeDoc, startDate: e.target.value })} /></div><div><label className="block text-sm font-medium text-gray-700 mb-1">{t.expiryDate}</label><input type="date" required className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none" value={newEmployeeDoc.endDate || ''} onChange={e => setNewEmployeeDoc({ ...newEmployeeDoc, endDate: e.target.value })} /></div></div><button type="submit" className="w-full bg-primary text-white py-2.5 rounded-lg font-bold hover:bg-teal-800 mt-2">{t.save}</button></form></div></div>
            )}

            {isAddInvoiceModalOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                <div className="bg-white rounded-2xl shadow-xl w-full max-w-md animate-in zoom-in-95 duration-200 overflow-hidden flex flex-col max-h-[90vh]">
                  <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 flex-shrink-0">
                    <h3 className="font-bold text-lg text-gray-800">{editingInvoiceId ? t.editInvoice : t.addInvoice}</h3>
                    <button onClick={() => setIsAddInvoiceModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                      <X size={20} />
                    </button>
                  </div>
                  <form onSubmit={handleAddOrUpdateInvoice} className="p-6 space-y-4 overflow-y-auto">
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">{t.invoiceNumber}</label>
                      <input type="text" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" value={newInvoice.invoiceNumber || ''} onChange={e => setNewInvoice({ ...newInvoice, invoiceNumber: e.target.value })} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm text-gray-600 mb-1">{t.invoiceAmount}</label>
                        <input type="number" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" value={newInvoice.amount || ''} onChange={e => setNewInvoice({ ...newInvoice, amount: Number(e.target.value) })} />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-600 mb-1">{t.penaltyAmount}</label>
                        <input type="number" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" value={newInvoice.penaltyAmount || ''} onChange={e => setNewInvoice({ ...newInvoice, penaltyAmount: Number(e.target.value) })} />
                      </div>
                    </div>

                    <div className="p-3 bg-blue-50 rounded-lg flex justify-between items-center">
                      <span className="text-blue-800 font-bold">{t.total}</span>
                      <span className="text-xl font-bold text-blue-900">SAR {((newInvoice.amount || 0) + (newInvoice.penaltyAmount || 0)).toLocaleString()}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm text-gray-600 mb-1">{t.issueDate}</label>
                        <input type="date" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" value={newInvoice.issueDate || ''} onChange={e => setNewInvoice({ ...newInvoice, issueDate: e.target.value })} />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-600 mb-1">{t.dueDate}</label>
                        <input type="date" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" value={newInvoice.dueDate || ''} onChange={e => setNewInvoice({ ...newInvoice, dueDate: e.target.value })} />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">{t.status}</label>
                      <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary outline-none" value={newInvoice.status || 'unpaid'} onChange={e => setNewInvoice({ ...newInvoice, status: e.target.value as any })}>
                        <option value="unpaid">{t.unpaid}</option>
                        <option value="paid">{t.paid}</option>
                        <option value="overdue">{t.overdue}</option>
                      </select>
                    </div>
                    <div className="flex gap-3 mt-6">
                      <button type="button" onClick={() => setIsAddInvoiceModalOpen(false)} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">{t.cancel}</button>
                      <button type="submit" className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90">{t.save}</button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {isAddViolationModalOpen && !isReadOnly && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg animate-in zoom-in-95 duration-200 overflow-hidden flex flex-col max-h-[90vh]">
                  <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 flex-shrink-0">
                    <h3 className="font-bold text-lg text-gray-800">{editingViolationId ? t.editViolation : t.addViolation}</h3>
                    <button onClick={() => setIsAddViolationModalOpen(false)}><Plus className="rotate-45 text-gray-400" /></button>
                  </div>
                  <form onSubmit={handleAddOrUpdateViolation} className="p-6 space-y-4 overflow-y-auto">
                    <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
                      <label className="flex items-center gap-3 cursor-pointer">
                        <div className="bg-white p-2 rounded-full shadow-sm text-blue-600">{isAnalyzing ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}</div>
                        <div className="flex-1">
                          <p className="font-medium text-blue-900 text-sm">{newViolationFile ? t.fileSelected : t.uploadHint}</p>
                          <p className="text-xs text-blue-600 truncate">{newViolationFile ? newViolationFile.name : t.optional}</p>
                        </div>
                        <input type="file" className="hidden" accept="image/*,.pdf" onChange={(e) => { if (e.target.files?.[0]) handleFileAnalysis(e.target.files[0], setNewViolationFile, setNewViolation); }} />
                      </label>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.violationAuthority}</label>
                        <div className="relative">
                          <Landmark className="absolute right-3 ltr:right-auto ltr:left-3 top-2.5 text-gray-400" size={18} />
                          <select
                            className="w-full pr-10 pl-3 ltr:pl-10 ltr:pr-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary appearance-none bg-white"
                            required
                            value={newViolation.authority || ''}
                            onChange={e => setNewViolation({ ...newViolation, authority: e.target.value })}
                          >
                            <option value="">{t.selectAuthority}</option>
                            {authorities.map((auth, idx) => (
                              <option key={idx} value={auth}>{auth}</option>
                            ))}
                          </select>
                          <div className="absolute left-3 top-3 pointer-events-none text-gray-400 ltr:right-3 ltr:left-auto">
                            <ChevronDown size={14} />
                          </div>
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.violationNumber}</label>
                        <div className="relative">
                          <Fingerprint className="absolute right-3 ltr:right-auto ltr:left-3 top-2.5 text-gray-400" size={18} />
                          <input type="text" required className="w-full pr-10 pl-3 ltr:pl-10 ltr:pr-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary font-mono" value={newViolation.violationNumber || ''} onChange={e => setNewViolation({ ...newViolation, violationNumber: e.target.value })} />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">{t.violationClause}</label>
                      <div className="relative">
                        <Scale className="absolute right-3 ltr:right-auto ltr:left-3 top-2.5 text-gray-400" size={18} />
                        <input type="text" className="w-full pr-10 pl-3 ltr:pl-10 ltr:pr-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary" value={newViolation.violationClause || ''} onChange={e => setNewViolation({ ...newViolation, violationClause: e.target.value })} />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.violationAmount}</label>
                        <div className="relative">
                          <CircleDollarSign className="absolute right-3 ltr:right-auto ltr:left-3 top-2.5 text-gray-400" size={18} />
                          <input type="number" step="any" required className="w-full pr-10 pl-3 ltr:pl-10 ltr:pr-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary font-mono" value={newViolation.amount || ''} onChange={e => setNewViolation({ ...newViolation, amount: e.target.value ? Number(e.target.value) : undefined })} />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.violationDate}</label>
                        <input type="date" required className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary" value={newViolation.date || ''} onChange={e => setNewViolation({ ...newViolation, date: e.target.value })} />
                      </div>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                      <p className="text-xs font-bold text-gray-700 mb-3 flex items-center gap-1.5"><Clock size={14} className="text-primary" /> {t.objectionPeriod}</p>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] font-medium text-gray-500 mb-1">{t.objectionStart}</label>
                          <input type="date" required className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded focus:ring-2 focus:ring-primary outline-none" value={newViolation.objectionStartDate || ''} onChange={e => setNewViolation({ ...newViolation, objectionStartDate: e.target.value })} />
                        </div>
                        <div>
                          <label className="block text-[10px] font-medium text-gray-500 mb-1">{t.objectionEnd}</label>
                          <input type="date" required className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded focus:ring-2 focus:ring-primary outline-none" value={newViolation.objectionEndDate || ''} onChange={e => setNewViolation({ ...newViolation, objectionEndDate: e.target.value })} />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">{t.violationNotes}</label>
                      <textarea className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary h-20 resize-none" value={newViolation.notes || ''} onChange={e => setNewViolation({ ...newViolation, notes: e.target.value })} />
                    </div>

                    <button type="submit" className="w-full bg-primary text-white py-3 rounded-lg font-bold hover:bg-teal-800 transition-all shadow-lg mt-2 flex-shrink-0">
                      {t.save}
                    </button>
                  </form>
                </div>
              </div>
            )}
          </>
        )
      )}

      <DeleteConfirmationModal
        isOpen={deleteConfirmation.isOpen}
        onClose={() => setDeleteConfirmation(prev => ({ ...prev, isOpen: false }))}
        onConfirm={confirmDeleteAction}
        title={deleteConfirmation.title}
        message={deleteConfirmation.message}
        t={t}
      />
    </div>
  );
}

