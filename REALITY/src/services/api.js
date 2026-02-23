import axios from 'axios';
import { API_BASE_URL } from '../config/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add Interceptor to attach token
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('aiauto_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const authService = {
    login: async (credentials) => {
        const response = await api.post('/auth/login', credentials);
        if (response.data.token) {
            localStorage.setItem('aiauto_token', response.data.token);
            localStorage.setItem('aiauto_user', JSON.stringify(response.data.user || response.data));
        }
        return response.data;
    },
    signup: async (userData) => {
        const response = await api.post('/signup/signup', userData);
        return response.data;
    },
    logout: () => {
        localStorage.removeItem('aiauto_token');
        localStorage.removeItem('aiauto_user');
    },
    getCurrentUser: () => {
        const user = localStorage.getItem('aiauto_user');
        return user ? JSON.parse(user) : null;
    }
};

export const dashboardService = {
    getStats: async () => {
        const response = await api.get('/dashboard/stats');
        return response.data;
    },
};

export const leadService = {
    getAll: async () => {
        const response = await api.get('/lead'); // Fixed path to /lead to match backend
        return response.data;
    },
    create: async (leadData) => {
        const response = await api.post('/lead', leadData);
        return response.data;
    },
    seed: async () => {
        const response = await api.post('/leads/seed');
        return response.data;
    },
};

export const projectService = {
    getAll: async () => {
        const response = await api.get('/projects');
        return response.data;
    },
    create: async (data) => {
        const response = await api.post('/projects', data);
        return response.data;
    },
    update: async (id, data) => {
        const response = await api.patch(`/projects/${id}`, data);
        return response.data;
    }
};

export const visitService = {
    getAll: async () => {
        const response = await api.get('/site-visits');
        return response.data;
    },
    create: async (data) => {
        const response = await api.post('/site-visits', data);
        return response.data;
    },
    updateStatus: async (id, status) => {
        const response = await api.patch(`/site-visits/${id}`, { status });
        return response.data;
    }
};

export const chatService = {
    sendMessage: async (messageData) => {
        const response = await api.post('/chat', messageData);
        return response.data;
    },
};

export const milestoneService = {
    getAll: async () => {
        const response = await api.get('/milestones');
        return response.data;
    },
    getByProject: async (projectId) => {
        const response = await api.get(`/milestones/project/${projectId}`);
        return response.data;
    },
    create: async (data) => {
        const response = await api.post('/milestones', data);
        return response.data;
    }
};

export const documentService = {
    getAll: async (params) => {
        const response = await api.get('/documents', { params });
        return response.data;
    },
    create: async (data) => {
        const response = await api.post('/documents', data);
        return response.data;
    },
    update: async (id, data) => {
        const response = await api.patch(`/documents/${id}`, data);
        return response.data;
    },
    uploadVersion: async (id, data) => {
        const response = await api.post(`/documents/${id}/version`, data);
        return response.data;
    }
};

export default api;

export const notificationService = {
    getAll: async (userId) => {
        const response = await api.get('/notifications', { headers: { 'x-user-id': userId } });
        return response.data;
    },
    markAsRead: async (id) => {
        const response = await api.patch(`/notifications/${id}/read`);
        return response.data;
    },
    getSettings: async (userId) => {
        const response = await api.get('/notifications/settings', { headers: { 'x-user-id': userId } });
        return response.data;
    },
    updateSettings: async (settings) => {
        const response = await api.put('/notifications/settings', settings, {
            headers: { 'x-user-id': settings.userId }
        });
        return response.data;
    }
};