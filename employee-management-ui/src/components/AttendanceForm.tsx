import React, { useState, useEffect } from 'react';
import { TextField, Button, Box, Alert, CircularProgress, Typography } from '@mui/material';
import { getEmployeeById } from '../services/employeeService'; // We need this service now
import { Employee } from '../types/employee';

interface AttendanceFormProps {
    onSubmit: (employeeId: number) => Promise<void>;
    onCancel: () => void;
}

const AttendanceForm: React.FC<AttendanceFormProps> = ({ onSubmit, onCancel }) => {
    const [employeeId, setEmployeeId] = useState('');
    const [verifiedEmployee, setVerifiedEmployee] = useState<Employee | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isVerifying, setIsVerifying] = useState(false); // For the ID check
    const [error, setError] = useState('');

    // This effect runs when the user stops typing in the Employee ID field
    useEffect(() => {
        // Clear previous results if the input is empty
        if (!employeeId) {
            setVerifiedEmployee(null);
            setError('');
            return;
        }

        setIsVerifying(true);
        setError('');

        // Debounce: Wait 500ms after user stops typing
        const handler = setTimeout(() => {
            const id = parseInt(employeeId, 10);
            if (isNaN(id)) {
                setIsVerifying(false);
                return;
            }

            getEmployeeById(id)
                .then(employee => {
                    setVerifiedEmployee(employee);
                })
                .catch(() => {
                    setVerifiedEmployee(null);
                    setError(`No employee found with ID: ${id}`);
                })
                .finally(() => {
                    setIsVerifying(false);
                });
        }, 500);

        // Cleanup function to cancel the timeout if the user starts typing again
        return () => {
            clearTimeout(handler);
        };
    }, [employeeId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        
        if (!verifiedEmployee) {
            setError("Please enter a valid Employee ID to find an employee first.");
            return;
        }

        setIsLoading(true);
        try {
            await onSubmit(verifiedEmployee.employeeID);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to mark attendance.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1, width: '100%' }}>
            {error && <Alert severity="error" sx={{ width: '100%', mb: 2 }}>{error}</Alert>}
            
            <Box sx={{ position: 'relative' }}>
                <TextField
                    margin="normal"
                    required
                    fullWidth
                    id="employeeId"
                    label="Employee ID"
                    name="employeeId"
                    type="number"
                    autoFocus
                    value={employeeId}
                    onChange={(e) => setEmployeeId(e.target.value)}
                />
                {isVerifying && <CircularProgress size={24} sx={{ position: 'absolute', top: '50%', right: 16, marginTop: '-12px' }} />}
            </Box>

            {/* These fields will auto-populate upon successful verification */}
            <TextField
                margin="normal"
                fullWidth
                label="Full Name"
                value={verifiedEmployee ? `${verifiedEmployee.firstName} ${verifiedEmployee.lastName}` : ''}
                disabled // This field is not editable
            />
            <TextField
                margin="normal"
                fullWidth
                label="Email"
                value={verifiedEmployee ? verifiedEmployee.email : ''}
                disabled // This field is not editable
            />

            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                <Button onClick={onCancel} variant="outlined">Cancel</Button>
                <Button 
                    type="submit" 
                    variant="contained" 
                    disabled={isLoading || isVerifying || !verifiedEmployee} // Button is disabled until a valid employee is found
                >
                    {isLoading ? 'Marking...' : 'Mark Present'}
                </Button>
            </Box>
        </Box>
    );
};

export default AttendanceForm;