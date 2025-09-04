import React, { useState, useContext, useEffect, useMemo } from 'react';
import { 
    Typography, Box, Paper, InputBase, Tooltip, Fab, Modal,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    alpha, styled, CircularProgress
} from '@mui/material';
import { ThemeContext } from '../contexts/ThemeContext';
import { getTodaysAttendance, markAttendance, AttendanceRecord } from '../services/attendanceService';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import AttendanceForm from '../components/AttendanceForm';


const Search = styled('div')(({ theme }) => ({
    position: 'relative',
    borderRadius: theme.shape.borderRadius,
    backgroundColor: alpha(theme.palette.common.white, 0.15),
    '&:hover': { backgroundColor: alpha(theme.palette.common.white, 0.25) },
    width: '100%',
    [theme.breakpoints.up('sm')]: { width: 'auto' },
}));

const SearchIconWrapper = styled('div')(({ theme }) => ({
    padding: theme.spacing(0, 2),
    height: '100%',
    position: 'absolute',
    pointerEvents: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
}));

const StyledInputBase = styled(InputBase)(({ theme }) => ({
    color: 'inherit',
    '& .MuiInputBase-input': {
        padding: theme.spacing(1, 1, 1, 0),
        paddingLeft: `calc(1em + ${theme.spacing(4)})`,
        transition: theme.transitions.create('width'),
        width: '100%',
    },
}));

const AttendancePage: React.FC = () => {
    const { mode } = useContext(ThemeContext);
    const [todaysRecords, setTodaysRecords] = useState<AttendanceRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);

    const glassmorphismStyle = {
        backdropFilter: 'blur(10px)',
        backgroundColor: mode === 'dark' ? 'rgba(30, 30, 30, 0.6)' : 'rgba(255, 255, 255, 0.6)',
        border: '1px solid',
        borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
        borderRadius: 2,
    };

    const fetchTodaysAttendance = async () => {
        try {
            const data = await getTodaysAttendance();
            setTodaysRecords(data);
        } catch (error) {
            console.error("Failed to fetch today's attendance", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTodaysAttendance();
    }, []);

    const handleFormSubmit = async (employeeId: number) => {
        const newRecord = await markAttendance(employeeId);
        setTodaysRecords(prev => [...prev, newRecord]);
        setIsModalOpen(false);
    };

    const filteredRecords = useMemo(() => {
        if (!searchQuery) return todaysRecords;
        return todaysRecords.filter(rec =>
            rec.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            rec.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            rec.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
            rec.employeeID.toString().includes(searchQuery)
        );
    }, [todaysRecords, searchQuery]);

    const modalStyle = { ...glassmorphismStyle, position: 'absolute' as 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: 400, p: 4 };

    return (
        <Box sx={{ pb: '96px' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 2 }}>
                <Typography variant="h4" color="text.primary">Today's Attendance</Typography>
                <Search sx={{ minWidth: '300px' }}>
                    <SearchIconWrapper><SearchIcon /></SearchIconWrapper>
                    <StyledInputBase placeholder="Search by ID, Name, or Email…" onChange={(e) => setSearchQuery(e.target.value)} />
                </Search>
            </Box>

            <Modal open={isModalOpen} onClose={() => setIsModalOpen(false)}>
                <Box sx={modalStyle}>
                    <Typography variant="h6" component="h2" color="text.primary">
                        Mark Attendance
                    </Typography>
                    <AttendanceForm onSubmit={handleFormSubmit} onCancel={() => setIsModalOpen(false)} />
                </Box>
            </Modal>
            
            <TableContainer component={Paper} elevation={0} sx={glassmorphismStyle}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell sx={{ color: 'text.primary', fontWeight: 'bold' }}>Employee ID</TableCell>
                            <TableCell sx={{ color: 'text.primary', fontWeight: 'bold' }}>Full Name</TableCell>
                            <TableCell sx={{ color: 'text.primary', fontWeight: 'bold' }}>Email</TableCell>
                            <TableCell sx={{ color: 'text.primary', fontWeight: 'bold' }}>Marked At</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {loading ? (
                            <TableRow><TableCell colSpan={4} align="center"><CircularProgress /></TableCell></TableRow>
                        ) : filteredRecords.length > 0 ? (
                            filteredRecords.map((rec) => (
                                <TableRow key={rec.employeeID} hover>
                                    <TableCell sx={{ color: 'text.secondary' }}>{rec.employeeID}</TableCell>
                                    <TableCell sx={{ color: 'text.secondary' }}>{`${rec.firstName} ${rec.lastName}`}</TableCell>
                                    <TableCell sx={{ color: 'text.secondary' }}>{rec.email}</TableCell>
                                    <TableCell sx={{ color: 'text.secondary' }}>
                                        {new Date(rec.markedAt).toLocaleString('en-IN', { 
                                            day: 'numeric', 
                                            month: 'short', 
                                            year: 'numeric', 
                                            hour: 'numeric', 
                                            minute: '2-digit' 
                                        })}
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow><TableCell colSpan={4} align="center" sx={{ color: 'text.secondary' }}>No attendance marked for today yet.</TableCell></TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            <Tooltip title="Mark Attendance">
                <Fab color="primary" onClick={() => setIsModalOpen(true)} sx={{ position: 'fixed', bottom: 32, right: 32 }}>
                    <AddIcon />
                </Fab>
            </Tooltip>
        </Box>
    );
};

export default AttendancePage;
