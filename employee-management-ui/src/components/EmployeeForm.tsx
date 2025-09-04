import React, { useState, useEffect, useContext } from 'react';
import { Employee } from '../types/employee';
import { ThemeContext } from '../contexts/ThemeContext';
import { 
    TextField, 
    Button, 
    Box, 
    MenuItem, 
    FormControl, 
    InputLabel, 
    Select,
    SelectChangeEvent 
} from '@mui/material';

interface EmployeeFormProps {
    onSubmit: (employee: Omit<Employee, 'employeeID'> | Employee) => void;
    onCancel: () => void;
    initialData?: Employee | null;
}

const getInitialState = (initialData?: Employee | null) => ({
    firstName: initialData?.firstName || '',
    lastName: initialData?.lastName || '',
    email: initialData?.email || '',
    jobTitle: initialData?.jobTitle || '',
    phoneNumber: initialData?.phoneNumber || '',
    salary: initialData?.salary !== undefined ? initialData.salary : '', 
    gender: initialData?.gender || 'Other',
});

const EmployeeForm: React.FC<EmployeeFormProps> = ({ onSubmit, onCancel, initialData }) => {
    const [formData, setFormData] = useState(getInitialState(initialData));
    const { mode } = useContext(ThemeContext); // Get theme mode for styling

    useEffect(() => {
        setFormData(getInitialState(initialData));
    }, [initialData]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSelectChange = (e: SelectChangeEvent<string>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const submissionData = {
            ...(initialData || {}),
            ...formData,
            salary: Number(formData.salary) || undefined,
            hireDate: initialData ? initialData.hireDate : new Date().toISOString()
        };
        onSubmit(submissionData);
    };

    const glassmorphismStyle = {
        backdropFilter: 'blur(10px)',
        backgroundColor: mode === 'dark' ? 'rgba(50, 50, 50, 0.7)' : 'rgba(255, 255, 255, 0.7)',
        border: '1px solid',
        borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
        borderRadius: 2
    };

    return (
        // The form no longer has its own background; it's transparent.
        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1, width: '100%' }}>
            {/* Row 1: First Name, Last Name */}
            <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                <TextField required fullWidth name="firstName" label="First Name" value={formData.firstName} onChange={handleChange} />
                <TextField required fullWidth name="lastName" label="Last Name" value={formData.lastName} onChange={handleChange} />
            </Box>
            {/* Row 2: Email, Phone */}
            <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                <TextField required fullWidth name="email" label="Email" type="email" value={formData.email} onChange={handleChange} />
                <TextField fullWidth name="phoneNumber" label="Phone" value={formData.phoneNumber} onChange={handleChange} />
            </Box>
            {/* Row 3: Job Title, Salary */}
            <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                <TextField fullWidth name="jobTitle" label="Job Title" value={formData.jobTitle} onChange={handleChange} />
                <TextField fullWidth name="salary" label="Salary" type="number" value={formData.salary} onChange={handleChange} />
            </Box>
            {/* Row 4: Gender */}
            <FormControl fullWidth margin="normal">
                <InputLabel>Gender</InputLabel>
                <Select
                    name="gender"
                    label="Gender"
                    value={formData.gender}
                    onChange={handleSelectChange}
                    // *** THIS IS THE FIX FOR THE OVERLAP ***
                    MenuProps={{
                        PaperProps: {
                            sx: {
                                ...glassmorphismStyle, // Apply glass style to the dropdown itself
                                zIndex: 2000 // Ensure it's on top of everything
                            }
                        }
                    }}
                >
                    <MenuItem value="Male">Male</MenuItem>
                    <MenuItem value="Female">Female</MenuItem>
                    <MenuItem value="Other">Other</MenuItem>
                </Select>
            </FormControl>
            {/* Action Row */}
            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                <Button onClick={onCancel} variant="outlined">Cancel</Button>
                <Button type="submit" variant="contained">Save</Button>
            </Box>
        </Box>
    );
};

export default EmployeeForm;