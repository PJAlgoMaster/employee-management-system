    import axios from 'axios';

    const API_URL = 'https://localhost:7038/api/auth'; // Base URL for the Auth Controller

    export const register = (data: any) => {
        return axios.post(`${API_URL}/register`, data);
    };

    export const login = async (data: any) => {
        const response = await axios.post(`${API_URL}/login`, data);
        if (response.data.token) {
            // Store the token in localStorage for session persistence
            localStorage.setItem('user_token', response.data.token);
        }
        return response.data;
    };

    export const logout = () => {
        localStorage.removeItem('user_token');
    };

    export const getCurrentToken = () => {
        return localStorage.getItem('user_token');
    };
    
