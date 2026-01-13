import { Company } from '../types';

// Configuration
// Using the path requested by the user. 
// NOTE: If your project is in a subfolder in htdocs (e.g. htdocs/my_project/backend_api), 
// you must add that subfolder to this path.
const API_BASE_URL = 'http://localhost/backend_api/public/api';

export const ApiService = {

    // 1. Authentication
    login: async (username: string, password: string): Promise<{ success: boolean; token?: string; user?: any; error?: string }> => {
        try {
            const res = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            const data = await res.json();
            if (res.ok && data.success) {
                localStorage.setItem('jwt_token', data.token);
                return { success: true, token: data.token, user: data.user };
            }
            return { success: false, error: data.error || 'Login failed' };
        } catch (e) {
            console.error('Login Error:', e);
            return { success: false, error: 'Network Error' };
        }
    },

    // 2. Data Fetching
    getCompanies: async (): Promise<Company[]> => {
        const token = localStorage.getItem('jwt_token');
        try {
            const res = await fetch(`${API_BASE_URL}/companies`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!res.ok) {
                console.warn('Backend Fetch Failed:', res.status, res.statusText);
                return [];
            }

            const data = await res.json();
            // The backend returns { companies: [...] }
            return (data.companies || []) as Company[];
        } catch (e) {
            console.error('Fetch Error:', e);
            return [];
        }
    },

    // 3. Sync
    syncData: async (payload: any) => {
        const token = localStorage.getItem('jwt_token');
        await fetch(`${API_BASE_URL}/sync`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });
    },

    // 4. Add Company
    addCompany: async (company: Partial<Company>): Promise<{ success: boolean; data?: Company; error?: string }> => {
        const token = localStorage.getItem('jwt_token');
        try {
            const res = await fetch(`${API_BASE_URL}/companies`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(company)
            });
            const data = await res.json();
            if (res.ok && data.success) {
                return { success: true, data: data.data };
            }
            return { success: false, error: data.error || 'Failed to create company' };
        } catch (e) {
            return { success: false, error: 'Network Error' };
        }
    },

    // 5. Add Service
    addService: async (service: any): Promise<{ success: boolean; data?: any; error?: string }> => {
        const token = localStorage.getItem('jwt_token');
        try {
            const res = await fetch(`${API_BASE_URL}/services`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(service)
            });
            const data = await res.json();
            if (res.ok && data.success) {
                return { success: true, data: data.data };
            }
            return { success: false, error: data.error || 'Failed to create service' };
        } catch (e) {
            return { success: false, error: 'Network Error' };
        }
    },

    // 6. Upload File
    uploadFile: async (file: File): Promise<{ success: boolean; url?: string; error?: string }> => {
        const token = localStorage.getItem('jwt_token');
        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await fetch(`${API_BASE_URL}/upload`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });
            const data = await res.json();
            if (res.ok && data.success) {
                return { success: true, url: data.url };
            }
            return { success: false, error: data.error || 'Upload failed' };
        } catch (e) {
            return { success: false, error: 'Network Error' };
        }
    }
};
