
import { Company, GovernmentPlatform, Task } from '../types';
import { INITIAL_COMPANIES, INITIAL_GOV_PLATFORMS, INITIAL_NATIONALITIES, INITIAL_CATEGORIES, INITIAL_ACTIVITIES, INITIAL_TASKS_MOCK, INITIAL_AUTHORITIES } from './mockData';

// LocalStorage Keys for Offline Fallback
const LOCAL_KEYS = {
  COMPANIES: 'tabe_companies_backup',
  PLATFORMS: 'tabe_platforms_backup',
  ADMIN: 'tabe_admin_backup',
  NATIONALITIES: 'tabe_nationalities_backup',
  CATEGORIES: 'tabe_categories_backup',
  ACTIVITIES: 'tabe_activities_backup',
  TASKS: 'tabe_tasks_backup',
  AUTHORITIES: 'tabe_authorities_backup'
};

export interface AdminProfileData {
  username: string;
  password: string;
  email: string;
  isEmailVerified: boolean;
}

const DEFAULT_ADMIN: AdminProfileData = {
  username: import.meta.env.VITE_ADMIN_USERNAME || 'admin',
  password: import.meta.env.VITE_ADMIN_PASSWORD || 'admin',
  email: 'admin@tabe.sa',
  isEmailVerified: false
};

// API Endpoint
const API_URL = './api.php';

// Helper: Local Storage Wrapper
const LocalStore = {
  get: <T>(key: string, fallback: T): T => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : fallback;
    } catch (e) {
      return fallback;
    }
  },
  set: (key: string, value: any) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error('LocalStore Save Error:', e);
    }
  }
};

// Backend Service for Hostinger (PHP + JSON)
export const Backend = {

  // --- Companies ---

  getCompanies: async (): Promise<Company[]> => {
    try {
      // Add timestamp to prevent caching
      const response = await fetch(`${API_URL}?t=${new Date().getTime()}`);
      if (!response.ok) throw new Error("Server error");

      const data = await response.json();
      if (data && data.companies) {
        LocalStore.set(LOCAL_KEYS.COMPANIES, data.companies);
        return Array.isArray(data.companies) && data.companies.length > 0 ? data.companies : INITIAL_COMPANIES;
      }
      return INITIAL_COMPANIES;
    } catch (e) {
      console.warn("Backend: Server unavailable or offline. Using Local Backup.", e);
      return LocalStore.get(LOCAL_KEYS.COMPANIES, INITIAL_COMPANIES);
    }
  },

  saveCompanies: async (companies: Company[]) => {
    // 1. Save Local (Instant)
    LocalStore.set(LOCAL_KEYS.COMPANIES, companies);

    // 2. Sync to Server (Async)
    try {
      await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'companies', data: companies })
      });
    } catch (e) {
      console.warn("Backend: Failed to sync to Server.", e);
    }
  },

  // --- Tasks ---

  getTasks: async (): Promise<Task[]> => {
    try {
      const response = await fetch(`${API_URL}?t=${new Date().getTime()}`);
      if (!response.ok) throw new Error("Server error");

      const data = await response.json();
      if (data && data.tasks) {
        LocalStore.set(LOCAL_KEYS.TASKS, data.tasks);
        return Array.isArray(data.tasks) ? data.tasks : INITIAL_TASKS_MOCK;
      }
      return INITIAL_TASKS_MOCK;
    } catch (e) {
      return LocalStore.get(LOCAL_KEYS.TASKS, INITIAL_TASKS_MOCK);
    }
  },

  saveTasks: async (tasks: Task[]) => {
    LocalStore.set(LOCAL_KEYS.TASKS, tasks);
    try {
      await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'tasks', data: tasks })
      });
    } catch (e) {
      console.warn("Backend: Failed to sync tasks to Server.", e);
    }
  },

  // --- Platforms ---

  getGovPlatforms: async (): Promise<GovernmentPlatform[]> => {
    try {
      const response = await fetch(`${API_URL}?t=${new Date().getTime()}`);
      if (!response.ok) throw new Error("Server error");

      const data = await response.json();
      if (data && data.platforms) {
        LocalStore.set(LOCAL_KEYS.PLATFORMS, data.platforms);
        return Array.isArray(data.platforms) && data.platforms.length > 0 ? data.platforms : INITIAL_GOV_PLATFORMS;
      }
      return INITIAL_GOV_PLATFORMS;
    } catch (e) {
      return LocalStore.get(LOCAL_KEYS.PLATFORMS, INITIAL_GOV_PLATFORMS);
    }
  },

  saveGovPlatforms: async (platforms: GovernmentPlatform[]) => {
    LocalStore.set(LOCAL_KEYS.PLATFORMS, platforms);
    try {
      await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'platforms', data: platforms })
      });
    } catch (e) {
      console.warn("Backend: Failed to sync platforms to Server.", e);
    }
  },

  // --- Nationalities ---

  getNationalities: async (): Promise<string[]> => {
    try {
      const response = await fetch(`${API_URL}?t=${new Date().getTime()}`);
      if (!response.ok) throw new Error("Server error");

      const data = await response.json();
      if (data && data.nationalities) {
        LocalStore.set(LOCAL_KEYS.NATIONALITIES, data.nationalities);
        return Array.isArray(data.nationalities) && data.nationalities.length > 0 ? data.nationalities : INITIAL_NATIONALITIES;
      }
      return INITIAL_NATIONALITIES;
    } catch (e) {
      return LocalStore.get(LOCAL_KEYS.NATIONALITIES, INITIAL_NATIONALITIES);
    }
  },

  saveNationalities: async (nationalities: string[]) => {
    LocalStore.set(LOCAL_KEYS.NATIONALITIES, nationalities);
    try {
      await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'nationalities', data: nationalities })
      });
    } catch (e) {
      console.warn("Backend: Failed to sync nationalities to Server.", e);
    }
  },

  // --- Categories ---

  getCategories: async (): Promise<string[]> => {
    try {
      const response = await fetch(`${API_URL}?t=${new Date().getTime()}`);
      if (!response.ok) throw new Error("Server error");

      const data = await response.json();
      if (data && data.categories) {
        LocalStore.set(LOCAL_KEYS.CATEGORIES, data.categories);
        return Array.isArray(data.categories) && data.categories.length > 0 ? data.categories : INITIAL_CATEGORIES;
      }
      return INITIAL_CATEGORIES;
    } catch (e) {
      return LocalStore.get(LOCAL_KEYS.CATEGORIES, INITIAL_CATEGORIES);
    }
  },

  saveCategories: async (categories: string[]) => {
    LocalStore.set(LOCAL_KEYS.CATEGORIES, categories);
    try {
      await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'categories', data: categories })
      });
    } catch (e) {
      console.warn("Backend: Failed to sync categories to Server.", e);
    }
  },

  // --- Activities ---

  getActivities: async (): Promise<string[]> => {
    try {
      const response = await fetch(`${API_URL}?t=${new Date().getTime()}`);
      if (!response.ok) throw new Error("Server error");

      const data = await response.json();
      if (data && data.activities) {
        LocalStore.set(LOCAL_KEYS.ACTIVITIES, data.activities);
        return Array.isArray(data.activities) && data.activities.length > 0 ? data.activities : INITIAL_ACTIVITIES;
      }
      return INITIAL_ACTIVITIES;
    } catch (e) {
      return LocalStore.get(LOCAL_KEYS.ACTIVITIES, INITIAL_ACTIVITIES);
    }
  },

  saveActivities: async (activities: string[]) => {
    LocalStore.set(LOCAL_KEYS.ACTIVITIES, activities);
    try {
      await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'activities', data: activities })
      });
    } catch (e) {
      console.warn("Backend: Failed to sync activities to Server.", e);
    }
  },

  // --- Authorities ---

  getAuthorities: async (): Promise<string[]> => {
    try {
      const response = await fetch(`${API_URL}?t=${new Date().getTime()}`);
      if (!response.ok) throw new Error("Server error");

      const data = await response.json();
      if (data && data.authorities) {
        LocalStore.set(LOCAL_KEYS.AUTHORITIES, data.authorities);
        return Array.isArray(data.authorities) && data.authorities.length > 0 ? data.authorities : INITIAL_AUTHORITIES;
      }
      return INITIAL_AUTHORITIES;
    } catch (e) {
      return LocalStore.get(LOCAL_KEYS.AUTHORITIES, INITIAL_AUTHORITIES);
    }
  },

  saveAuthorities: async (authorities: string[]) => {
    LocalStore.set(LOCAL_KEYS.AUTHORITIES, authorities);
    try {
      await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'authorities', data: authorities })
      });
    } catch (e) {
      console.warn("Backend: Failed to sync authorities to Server.", e);
    }
  },

  // --- Admin Profile ---

  getAdminProfile: async (): Promise<AdminProfileData> => {
    try {
      const response = await fetch(`${API_URL}?t=${new Date().getTime()}`);
      if (!response.ok) throw new Error("Server error");

      const data = await response.json();
      if (data && data.adminProfile) {
        LocalStore.set(LOCAL_KEYS.ADMIN, data.adminProfile);
        return data.adminProfile;
      }
      return DEFAULT_ADMIN;
    } catch (e) {
      return LocalStore.get(LOCAL_KEYS.ADMIN, DEFAULT_ADMIN);
    }
  },

  saveAdminProfile: async (profile: AdminProfileData) => {
    LocalStore.set(LOCAL_KEYS.ADMIN, profile);
    try {
      await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'adminProfile', data: profile })
      });
    } catch (e) {
      console.warn("Backend: Failed to sync Admin Profile to Server.", e);
    }
  },

  resetDatabase: async () => {
    localStorage.clear();
    window.location.reload();
  }
};
