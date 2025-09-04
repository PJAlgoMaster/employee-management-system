import React, { useEffect, useState, useContext, useMemo } from 'react';
import { getEmployees, createEmployee, updateEmployee, deleteEmployee } from '../services/employeeService';
import { Employee } from '../types/employee';
import EmployeeForm from '../components/EmployeeForm';
import {
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    Paper, CircularProgress, Typography, Box, Modal, IconButton, Fab, Tooltip
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import { ThemeContext } from '../contexts/ThemeContext';

interface EmployeeListPageProps {
    searchQuery: string;
}

const EmployeeListPage: React.FC<EmployeeListPageProps> = ({ searchQuery }) => {
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
    const { mode } = useContext(ThemeContext);

    const glassmorphismStyle = {
        backdropFilter: 'blur(10px)',
        backgroundColor: mode === 'dark' ? 'rgba(30, 30, 30, 0.6)' : 'rgba(255, 255, 255, 0.6)',
        border: '1px solid',
        borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
        borderRadius: 2,
    };
    
    useEffect(() => { fetchEmployees(); }, []);
    const fetchEmployees = async () => { 
        try { 
            setLoading(true); 
            const data = await getEmployees(); 
            setEmployees(data); 
        } catch (err) { 
            setError('Failed to fetch employees. Is the backend running?'); 
        } finally { 
            setLoading(false); 
        } 
    };
    const handleOpenModal = (employee: Employee | null = null) => { setEditingEmployee(employee); setIsModalOpen(true); };
    const handleCloseModal = () => { setEditingEmployee(null); setIsModalOpen(false); };
    const handleFormSubmit = async (employeeData: Omit<Employee, 'employeeID'> | Employee) => { 
        try { 
            if (editingEmployee) { await updateEmployee(employeeData as Employee); } 
            else { await createEmployee(employeeData as Omit<Employee, 'employeeID'>); } 
            fetchEmployees(); handleCloseModal(); 
        } catch (err) { 
            console.error('Failed to save employee:', err); 
        } 
    };
    const handleDelete = async (id: number) => { 
        if (window.confirm('Are you sure you want to delete this employee?')) { 
            try { await deleteEmployee(id); fetchEmployees(); } 
            catch (err) { console.error('Failed to delete employee:', err); } 
        } 
    };

    const filteredEmployees = useMemo(() => {
        if (!searchQuery) return employees;
        return employees.filter(emp => 
            emp.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            emp.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            emp.email.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [employees, searchQuery]);

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;
    if (error) return <Typography color="error" align="center" mt={4}>{error}</Typography>;

    const modalStyle = { ...glassmorphismStyle, position: 'absolute' as 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: 400, p: 4 };

    return (
        <Box sx={{ pb: '96px' }}> 
            <Modal open={isModalOpen} onClose={handleCloseModal}>
                <Box sx={modalStyle}>
                    <Typography variant="h6" component="h2" color="text.primary">
                        {editingEmployee ? 'Edit Employee' : 'Add New Employee'}
                    </Typography>
                    <EmployeeForm onSubmit={handleFormSubmit} onCancel={handleCloseModal} initialData={editingEmployee} />
                </Box>
            </Modal>

            <TableContainer component={Paper} elevation={0} sx={glassmorphismStyle}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell sx={{ color: 'text.primary', fontWeight: 'bold' }}>ID</TableCell>
                            <TableCell sx={{ color: 'text.primary', fontWeight: 'bold' }}>Full Name</TableCell>
                            <TableCell sx={{ color: 'text.primary', fontWeight: 'bold' }}>Email</TableCell>
                            <TableCell sx={{ color: 'text.primary', fontWeight: 'bold' }}>Phone</TableCell>
                            <TableCell sx={{ color: 'text.primary', fontWeight: 'bold' }}>Gender</TableCell>
                            <TableCell sx={{ color: 'text.primary', fontWeight: 'bold' }}>Salary</TableCell>
                            <TableCell align="right" sx={{ color: 'text.primary', fontWeight: 'bold' }}>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {filteredEmployees.map((employee) => (
                            <TableRow key={employee.employeeID} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                                <TableCell sx={{ color: 'text.secondary' }}>{employee.employeeID}</TableCell>
                                <TableCell sx={{ color: 'text.secondary' }}>
                                    {`${employee.firstName} ${employee.lastName}`}
                                </TableCell>
                                <TableCell sx={{ color: 'text.secondary' }}>{employee.email}</TableCell>
                                <TableCell sx={{ color: 'text.secondary' }}>{employee.phoneNumber || 'N/A'}</TableCell>
                                <TableCell sx={{ color: 'text.secondary' }}>{employee.gender || 'N/A'}</TableCell>
                                <TableCell sx={{ color: 'text.secondary' }}>
                                    {employee.salary !== undefined && employee.salary !== null
                                        ? employee.salary.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
                                        : 'N/A'
                                    }
                                </TableCell>
                                <TableCell align="right">
                                    <Tooltip title="Edit"><IconButton color="inherit" onClick={() => handleOpenModal(employee)}><EditIcon /></IconButton></Tooltip>
                                    <Tooltip title="Delete"><IconButton color="inherit" onClick={() => handleDelete(employee.employeeID)}><DeleteIcon /></IconButton></Tooltip>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Tooltip title="Add New Employee">
                <Fab color="primary" aria-label="add" onClick={() => handleOpenModal()} sx={{ position: 'fixed', bottom: 32, right: 32 }}>
                    <AddIcon />
                </Fab>
            </Tooltip>
        </Box>
    );
};

export default EmployeeListPage;
