import axios from 'axios';

const api = axios.create({ baseURL: 'https://localhost:7038/api/reports' });
api.interceptors.request.use((config) => { const token = localStorage.getItem('token'); if (token) config.headers.Authorization = `Bearer ${token}`; return config; });

const downloadFile = (blob: Blob, filename: string) => {
    const url = window.URL.createObjectURL(blob); const a = document.createElement('a');
    a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    window.URL.revokeObjectURL(url);
};

// Directory
export const downloadDirectoryPdf = async () => { const res = await api.get('/directory/pdf', { responseType: 'blob' }); downloadFile(res.data, 'Directory_Analysis.pdf'); };
export const downloadDirectoryExcel = async () => { const res = await api.get('/directory/excel', { responseType: 'blob' }); downloadFile(res.data, 'Directory_Raw_Data.xlsx'); };

// Attendance
export const downloadAttendancePdf = async () => { const res = await api.get('/attendance/pdf', { responseType: 'blob' }); downloadFile(res.data, 'Attendance_Analysis.pdf'); };
export const downloadAttendanceExcel = async () => { const res = await api.get('/attendance/excel', { responseType: 'blob' }); downloadFile(res.data, 'Attendance_Raw_Data.xlsx'); };

// Salary
export const downloadSalaryPdf = async () => { const res = await api.get('/salary/pdf', { responseType: 'blob' }); downloadFile(res.data, 'Salary_Analysis.pdf'); };
export const downloadSalaryExcel = async () => { const res = await api.get('/salary/excel', { responseType: 'blob' }); downloadFile(res.data, 'Salary_Raw_Data.xlsx'); };

// Department
export const downloadDepartmentPdf = async () => { const res = await api.get('/department/pdf', { responseType: 'blob' }); downloadFile(res.data, 'Department_Analysis.pdf'); };
export const downloadDepartmentExcel = async () => { const res = await api.get('/department/excel', { responseType: 'blob' }); downloadFile(res.data, 'Department_Raw_Data.xlsx'); };

// Performance
export const downloadPerformancePdf = async () => { const res = await api.get('/performance/pdf', { responseType: 'blob' }); downloadFile(res.data, 'Performance_Analysis.pdf'); };
export const downloadPerformanceExcel = async () => { const res = await api.get('/performance/excel', { responseType: 'blob' }); downloadFile(res.data, 'Performance_Raw_Data.xlsx'); };

// Hiring
export const downloadHiringPdf = async () => { const res = await api.get('/hiring/pdf', { responseType: 'blob' }); downloadFile(res.data, 'Hiring_Analysis.pdf'); };
export const downloadHiringExcel = async () => { const res = await api.get('/hiring/excel', { responseType: 'blob' }); downloadFile(res.data, 'Hiring_Raw_Data.xlsx'); };