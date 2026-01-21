import axios from 'axios';

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add token
api.interceptors.request.use(
    (config) => {
        // Fix for cPanel: If baseURL is '.../api' and url is '/auth/login', Axios strips the '/api'.
        // We remove the leading slash from the URL to make it relative to the baseURL.
        if (config.baseURL && config.url && config.url.startsWith('/')) {
            config.url = config.url.substring(1);
        }

        if (typeof window !== 'undefined') {
            const token = localStorage.getItem('token');
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Only auto-logout if it's truly an invalid token, not a temporary server/DB glich
            const errMsg = error.response?.data?.message || '';
            const errDetail = error.response?.data?.error || '';

            // If it's a DB connection error masquerading as 401, DON'T logout
            if (!errDetail.includes('Connection') && !errDetail.includes('MaxClients')) {
                if (typeof window !== 'undefined') {
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    window.location.href = '/login';
                }
            }
        }

        // Handle subscription expiry (402 Payment Required)
        if (error.response?.status === 402) {
            if (typeof window !== 'undefined') {
                const user = JSON.parse(localStorage.getItem('user') || '{}');
                if (user.role === 'Shop Owner') {
                    window.location.href = '/subscription';
                }
            }
        }

        return Promise.reject(error);
    }
);

export default api;
