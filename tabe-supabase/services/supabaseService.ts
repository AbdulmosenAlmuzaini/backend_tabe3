
import { supabase } from '../supabaseClient';
import { Company, Service } from '../types';

// Helper to map DB snake_case to Frontend camelCase
const mapCompanyFromDB = (data: any): Company => ({
    ...data,
    ownerName: data.owner_name,
    mobileNumber: data.mobile_number,
    registrationDate: data.created_at,
    // Add other fields mapping if necessary
    services: [], employees: [], appointments: [], violations: [], invoices: []
});

// Helper to map Frontend camelCase to DB snake_case (Synchronous)
const mapCompanyToDB = (company: Partial<Company>, userId: string) => ({
    user_id: userId,
    name: company.name,
    owner_name: company.ownerName,
    mobile_number: company.mobileNumber,
    email: company.email,
    activities: company.activities,
    // username/password managed by Supabase Auth, not stored in companies table
});

export const ApiService = {

    // 1. Authentication
    login: async (email: string, password: string) => {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });

        if (error) {
            return { success: false, error: error.message };
        }

        return { success: true, token: data.session?.access_token, user: data.user };
    },

    register: async (email: string, password: string) => {
        const { data, error } = await supabase.auth.signUp({
            email,
            password
        });

        if (error) return { success: false, error: error.message };

        return { success: true, user: data.user, session: data.session };
    },

    // 2. Data Fetching
    getCompanies: async (): Promise<Company[]> => {
        const { data, error } = await supabase
            .from('companies')
            .select('*');

        if (error) {
            console.error(error);
            return [];
        }

        return data.map(mapCompanyFromDB);
    },

    // 3. Sync (Not needed in Supabase usually, but stubbing for compatibility)
    syncData: async (payload: any) => {
        console.log("Sync handled by Supabase Realtime (optional)");
    },

    // 4. Add Company
    addCompany: async (company: Partial<Company>) => {
        const userResponse = await supabase.auth.getUser();
        const user = userResponse.data.user;

        if (!user) return { success: false, error: "No user logged in" };

        const dbPayload = mapCompanyToDB(company, user.id);

        const { data, error } = await supabase
            .from('companies')
            .insert(dbPayload)
            .select() // Return inserted data
            .single();

        if (error) return { success: false, error: error.message };
        return { success: true, data: mapCompanyFromDB(data) };
    },

    // 5. Add Service
    addService: async (service: any) => {
        const { data, error } = await supabase
            .from('services')
            .insert({
                company_id: service.companyId,
                name: service.name,
                category: service.category,
                start_date: service.startDate,
                end_date: service.endDate,
                due_date: service.dueDate,
                status: service.status,
                doc_url: service.docUrl,
                logo_url: service.logo
            })
            .select()
            .single();

        if (error) return { success: false, error: error.message };
        return { success: true, data }; // Frontend will need to adapt this if strict typing used
    },

    // 6. Upload File
    uploadFile: async (file: File) => {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `${fileName}`;

        const { error } = await supabase.storage
            .from('uploads')
            .upload(filePath, file);

        if (error) return { success: false, error: error.message };

        const { data } = supabase.storage.from('uploads').getPublicUrl(filePath);
        return { success: true, url: data.publicUrl };
    }
};
