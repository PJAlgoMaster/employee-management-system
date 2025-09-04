import axios from 'axios';
import { Employee } from '../types/employee';

const api = axios.create({
    baseURL: 'https://localhost:7038/api/employees' // Use your correct backend port
});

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

export const getEmployees = async (): Promise<Employee[]> => {
  const response = await api.get('/');
  return response.data;
};

// *** ADD THIS NEW FUNCTION ***
// Fetches a single employee's details by their unique ID
export const getEmployeeById = async (id: number): Promise<Employee> => {
    const response = await api.get(`/${id}`);
    return response.data;
};
// ***************************

export const createEmployee = async (employee: Omit<Employee, 'employeeID'>): Promise<Employee> => {
    const response = await api.post('/', employee);
    return response.data;
};

export const updateEmployee = async (employee: Employee): Promise<void> => {
    await api.put(`/${employee.employeeID}`, employee);
};

export const deleteEmployee = async (id: number): Promise<void> => {
    await api.delete(`/${id}`);
};