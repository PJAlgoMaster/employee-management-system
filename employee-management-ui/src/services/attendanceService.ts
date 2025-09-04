import axios from 'axios';

// Define a type for the data we expect from the backend
export interface AttendanceRecord {
    employeeID: number;
    firstName: string;
    lastName: string;
    email: string;
    markedAt: string;
}

const api = axios.create({
    baseURL: 'https://localhost:7038/api/attendance' // Use your correct backend port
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

// Gets all of today's attendance records
export const getTodaysAttendance = async (): Promise<AttendanceRecord[]> => {
    const response = await api.get('/today');
    return response.data;
};

// Marks attendance for a specific employee ID
export const markAttendance = async (employeeId: number): Promise<AttendanceRecord> => {
    const response = await api.post('/mark', { employeeId });
    return response.data;
};