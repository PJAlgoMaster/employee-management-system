import React, { useState, useContext, useEffect } from 'react';
import { Typography, Box, Paper, Button, CircularProgress, Tabs, Tab } from '@mui/material';
import { ThemeContext } from '../contexts/ThemeContext';
import { 
    downloadDirectoryPdf, downloadDirectoryExcel, 
    downloadSalaryPdf, downloadSalaryExcel, 
    downloadAttendancePdf, downloadAttendanceExcel,
    downloadDepartmentPdf, downloadDepartmentExcel,
    downloadHiringPdf, downloadHiringExcel,
    downloadPerformancePdf, downloadPerformanceExcel
} from '../services/reportService';
import { getAnalyticsSummary, AnalyticsSummary } from '../services/analyticsService';
import { 
    PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line 
} from 'recharts';

// --- Reusable Component for Chart Cards ---
const ChartCard: React.FC<{ title: string; children: React.ReactNode; downloadButtons?: React.ReactNode }> = ({ title, children, downloadButtons }) => {
    const { mode } = useContext(ThemeContext);
    const glassmorphismStyle = {
        backdropFilter: 'blur(10px)',
        backgroundColor: mode === 'dark' ? 'rgba(30, 30, 30, 0.6)' : 'rgba(255, 255, 255, 0.6)',
        border: '1px solid',
        borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
        borderRadius: 2, p: 3, mb: 3
    };
    return (
        <Paper elevation={0} sx={glassmorphismStyle}>
            <Typography variant="h6" color="text.primary" gutterBottom>{title}</Typography>
            {children}
            {downloadButtons && <Box mt={3}>{downloadButtons}</Box>}
        </Paper>
    );
};

// --- Main Reports Page Component ---
const ReportsPage: React.FC = () => {
    const { accentColor } = useContext(ThemeContext);
    const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
    const [loading, setLoading] = useState(true);
    const [tabIndex, setTabIndex] = useState(0);

    useEffect(() => {
        getAnalyticsSummary().then(setSummary).catch(err => console.error("Failed to fetch analytics", err)).finally(() => setLoading(false));
    }, []);

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF'];
    const handleTabChange = (event: React.SyntheticEvent, newValue: number) => setTabIndex(newValue);
    const renderDownloadButtons = (pdfHandler: () => void, excelHandler: () => void) => (
         <>
            <Button onClick={pdfHandler} variant="contained" sx={{mr: 2}}>Download Analysis (PDF)</Button>
            <Button onClick={excelHandler} variant="outlined">Download Raw Data (Excel)</Button>
        </>
    );

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;
    if (!summary) return <Typography color="error">Failed to load analytics data.</Typography>;

    return (
        <Box>
            <Typography variant="h4" gutterBottom color="text.primary">Reports & Analytics</Typography>

            <Tabs value={tabIndex} onChange={handleTabChange} sx={{ mb: 3 }} variant="scrollable" scrollButtons="auto">
                <Tab label="Directory" />
                <Tab label="Attendance" />
                <Tab label="Salary" />
                <Tab label="Department" />
                <Tab label="Hiring" />
                <Tab label="Performance" />
            </Tabs>
            
            {tabIndex === 0 && (
                <ChartCard title={`Employee Directory (Total: ${summary.totalEmployees})`} downloadButtons={renderDownloadButtons(downloadDirectoryPdf, downloadDirectoryExcel)}>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                        <Box sx={{ width: '100%', minWidth: 250, flex: 1, height: 300 }}>
                            <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={summary.genderDistribution} dataKey="value" nameKey="Name" cx="50%" cy="50%" outerRadius={80} fill={accentColor} label><Legend /><Tooltip /></Pie></PieChart></ResponsiveContainer>
                        </Box>
                        <Box sx={{ width: '100%', minWidth: 300, flex: 1, height: 300 }}>
                            <ResponsiveContainer width="100%" height="100%"><BarChart data={summary.departmentDistribution}><CartesianGrid /><XAxis dataKey="name" /><YAxis /><Tooltip /><Legend /><Bar dataKey="value" name="Employees" fill={accentColor} /></BarChart></ResponsiveContainer>
                        </Box>
                    </Box>
                </ChartCard>
            )}
            {tabIndex === 1 && (
                <ChartCard title="Attendance Analysis" downloadButtons={renderDownloadButtons(downloadAttendancePdf, downloadAttendanceExcel)}>
                     <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                         <Box sx={{ width: '100%', minWidth: 250, flex: 1, height: 300 }}>
                             <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={summary.attendanceByGender} dataKey="value" nameKey="Name" cx="50%" cy="50%" outerRadius={80} fill={accentColor} label><Tooltip /><Legend /></Pie></PieChart></ResponsiveContainer>
                         </Box>
                         <Box sx={{ width: '100%', minWidth: 300, flex: 1, height: 300 }}>
                            <ResponsiveContainer width="100%" height="100%"><BarChart data={summary.attendanceByDepartment}><CartesianGrid /><XAxis dataKey="name" /><YAxis /><Tooltip /><Legend /><Bar dataKey="value" name="Total Attendance" fill={accentColor} /></BarChart></ResponsiveContainer>
                         </Box>
                     </Box>
                </ChartCard>
            )}
            {tabIndex === 2 && (
                 <ChartCard title="Salary Analysis" downloadButtons={renderDownloadButtons(downloadSalaryPdf, downloadSalaryExcel)}>
                     <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                         <Box sx={{ width: '100%', minWidth: 250, flex: 1, height: 300 }}>
                            <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={summary.genderSalary} dataKey="value" nameKey="Name" cx="50%" cy="50%" outerRadius={80} fill={accentColor} label={(e: any) => `$${((e.value || 0)/1000).toFixed(0)}k`}><Tooltip formatter={(v: number) => `$${v.toLocaleString()}`}/><Legend /></Pie></PieChart></ResponsiveContainer>
                         </Box>
                         <Box sx={{ width: '100%', minWidth: 300, flex: 1, height: 300 }}>
                            <ResponsiveContainer width="100%" height="100%"><BarChart data={summary.departmentSalary}><CartesianGrid /><XAxis dataKey="name" /><YAxis tickFormatter={(t) => `$${(t/1000)}k`}/><Tooltip formatter={(v: number) => `$${v.toLocaleString()}`}/><Legend /><Bar dataKey="value" name="Total Payout" fill={accentColor} /></BarChart></ResponsiveContainer>
                         </Box>
                     </Box>
                 </ChartCard>
            )}
            {tabIndex === 3 && (
                 <ChartCard title="Department Gender Breakdown" downloadButtons={renderDownloadButtons(downloadDepartmentPdf, downloadDepartmentExcel)}>
                     <Box sx={{ height: 300 }}><ResponsiveContainer width="100%"><BarChart data={summary.departmentGenderBreakdown}><CartesianGrid /><XAxis dataKey="department" /><YAxis /><Tooltip /><Legend /><Bar dataKey="male" name="Male" stackId="a" fill={COLORS[0]} /><Bar dataKey="female" name="Female" stackId="a" fill={COLORS[1]} /><Bar dataKey="other" name="Other" stackId="a" fill={COLORS[2]} /></BarChart></ResponsiveContainer></Box>
                 </ChartCard>
            )}
            {tabIndex === 4 && (
                 <ChartCard title="Hiring Trends by Month" downloadButtons={renderDownloadButtons(downloadHiringPdf, downloadHiringExcel)}>
                     <Box sx={{ height: 300 }}><ResponsiveContainer width="100%"><LineChart data={summary.hiringTrends}><CartesianGrid /><XAxis dataKey="name" /><YAxis /><Tooltip /><Legend /><Line type="monotone" dataKey="hires" stroke={accentColor} strokeWidth={2} /></LineChart></ResponsiveContainer></Box>
                 </ChartCard>
            )}
            {tabIndex === 5 && (
                 <ChartCard title="Top 10 Performers by Salary" downloadButtons={renderDownloadButtons(downloadPerformancePdf, downloadPerformanceExcel)}>
                     <Box sx={{ height: 400 }}><ResponsiveContainer width="100%"><BarChart layout="vertical" data={summary.topPerformers} margin={{left: 120}}><CartesianGrid /><XAxis type="number" tickFormatter={(t) => `$${(t/1000)}k`} /><YAxis type="category" dataKey="fullName" width={150} /><Tooltip formatter={(v: number) => `$${v.toLocaleString()}`}/><Legend /><Bar dataKey="salary" name="Current Salary" fill={accentColor} /></BarChart></ResponsiveContainer></Box>
                 </ChartCard>
            )}
        </Box>
    );
};

export default ReportsPage;