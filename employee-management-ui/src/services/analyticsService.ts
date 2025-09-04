// src/services/analyticsService.ts

import axios from 'axios';

// This is the final, corrected interface.
export interface AnalyticsSummary {
    totalEmployees: number;
    // Changed `name` to `Name` for the PieChart's `nameKey` prop
    genderDistribution: { Name: string; value: number }[];
    departmentDistribution: { name: string; value: number }[];
    // Changed `name` to `Name` for the PieChart's `nameKey` prop
    genderSalary: { Name: string; value: number }[];
    departmentSalary: { name: string; value: number }[];
    departmentGenderBreakdown: { department: string; male: number; female: number; other: number }[];
    hiringTrends: { name: string; hires: number }[];
    // Changed `name` to `fullName` for the BarChart's `dataKey` prop
    topPerformers: { fullName: string; salary: number; department: string }[];
    
    // Added these properties to fix the original error
    attendanceByGender: { Name: string; value: number }[];
    attendanceByDepartment: { name: string; value: number }[];
}

const api = axios.create({
    baseURL: 'https://localhost:7038/api/analytics' // Your actual API endpoint
});

// This interceptor correctly adds the auth token to requests.
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

/**
 * Fetches the analytics summary data from the API.
 * The generic <AnalyticsSummary> tells TypeScript what shape to expect in response.data.
 */
export const getAnalyticsSummary = async (): Promise<AnalyticsSummary> => {
    const response = await api.get<AnalyticsSummary>('/summary');
    return response.data;
};