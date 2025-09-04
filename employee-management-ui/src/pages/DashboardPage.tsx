import React, { useContext } from 'react';
import { Typography, Box, Paper } from '@mui/material';
import InfoIcon from '@mui/icons-material/Info';
import { ThemeContext } from '../contexts/ThemeContext'; // Import the theme context

const DashboardPage: React.FC = () => {
    const { mode } = useContext(ThemeContext); // Get current theme mode

    // Define the glass style for the cards
    const glassmorphismStyle = {
        backdropFilter: 'blur(10px)',
        backgroundColor: mode === 'dark' ? 'rgba(30, 30, 30, 0.7)' : 'rgba(255, 255, 255, 0.7)',
        border: '1px solid',
        borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
        borderRadius: 2,
        p: 2,
        display: 'flex',
        alignItems: 'center'
    };

    return (
        <Box>
            <Typography variant="h4" gutterBottom>
                Dashboard
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                {/* Welcome Card */}
                <Box sx={{ flex: '1 1 300px' }}>
                    <Paper elevation={0} sx={glassmorphismStyle}>
                        <InfoIcon color="primary" sx={{ mr: 2, fontSize: 40 }} />
                        <Box>
                            <Typography variant="h6">Welcome!</Typography>
                            <Typography color="text.secondary">
                                This is your employee management dashboard.
                            </Typography>
                        </Box>
                    </Paper>
                </Box>
                {/* Reports Card */}
                <Box sx={{ flex: '1 1 300px' }}>
                    <Paper elevation={0} sx={glassmorphismStyle}>
                        <InfoIcon color="primary" sx={{ mr: 2, fontSize: 40 }} />
                        <Box>
                            <Typography variant="h6">Reports</Typography>
                            <Typography color="text.secondary">
                                Generate and view reports in the reports section.
                            </Typography>
                        </Box>
                    </Paper>
                </Box>
            </Box>
        </Box>
    );
};

export default DashboardPage;