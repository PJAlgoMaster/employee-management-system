import React, { useState, useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import AssessmentIcon from '@mui/icons-material/Assessment';
import { 
    AppBar, Toolbar, Typography, Button, Drawer, List, ListItem, ListItemButton, 
    ListItemText, Box, Divider, Switch, ListItemIcon, IconButton, Popover, InputBase,
    styled, alpha
} from '@mui/material';
import { ThemeContext } from '../contexts/ThemeContext';
import MenuIcon from '@mui/icons-material/Menu';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import SettingsIcon from '@mui/icons-material/Settings';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import ColorLensIcon from '@mui/icons-material/ColorLens';
import WallpaperIcon from '@mui/icons-material/Wallpaper';
import DeleteIcon from '@mui/icons-material/Delete';
import SearchIcon from '@mui/icons-material/Search';

const drawerWidth = 240;
const collapsedDrawerWidth = 80;

const Search = styled('div')(({ theme }) => ({
  position: 'relative',
  borderRadius: '24px',
  backgroundColor: alpha(theme.palette.text.secondary, 0.1),
  '&:hover': { backgroundColor: alpha(theme.palette.text.secondary, 0.15) },
  marginRight: theme.spacing(2),
  marginLeft: 0,
  width: '100%',
  [theme.breakpoints.up('sm')]: { marginLeft: theme.spacing(3), width: 'auto' },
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
  color: 'text.secondary',
  '& .MuiInputBase-input': {
    padding: theme.spacing(1, 1, 1, 0),
    paddingLeft: `calc(1em + ${theme.spacing(4)})`,
    transition: theme.transitions.create('width'),
    width: '100%',
    [theme.breakpoints.up('md')]: { width: '40ch' },
  },
}));

interface LayoutProps {
    onLogout: () => void;
    children: React.ReactNode;
    onSearch: (query: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ onLogout, children, onSearch }) => {
    const { mode, toggleColorMode, setAccentColor, accentColor, backgroundImage, setBackgroundImage } = useContext(ThemeContext);
    const [isDrawerOpen, setIsDrawerOpen] = useState(true);
    const [settingsAnchor, setSettingsAnchor] = useState<null | HTMLElement>(null);
    const location = useLocation();

    const handleDrawerToggle = () => setIsDrawerOpen(!isDrawerOpen);
    const handleSettingsClick = (event: React.MouseEvent<HTMLElement>) => setSettingsAnchor(event.currentTarget);
    const handleSettingsClose = () => setSettingsAnchor(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) setBackgroundImage(file);
    };

    const glassmorphismStyle = {
        backdropFilter: 'blur(10px)',
        backgroundColor: mode === 'dark' ? 'rgba(30, 30, 30, 0.5)' : 'rgba(255, 255, 255, 0.5)',
        border: '1px solid',
        borderColor: mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
    };
    
    const menuItems = [
        { text: 'Dashboard', path: '/dashboard', icon: <DashboardIcon /> },
        { text: 'Employees', path: '/employees', icon: <PeopleIcon /> },
        { text: 'Attendance', path: '/attendance', icon: <EventAvailableIcon /> },
        { text: 'Reports', path: '/reports', icon: <AssessmentIcon /> },
    ];

    return (
        <Box sx={{ display: 'flex' }}>
            <Box sx={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', zIndex: -1, backgroundImage: `url(${backgroundImage})`, backgroundSize: 'cover', backgroundPosition: 'center', transition: 'background-image 0.5s ease-in-out' }} />
            
            <AppBar position="fixed" elevation={0} sx={{ ...glassmorphismStyle, color: 'text.primary', zIndex: (theme) => theme.zIndex.drawer + 1 }}>
                <Toolbar>
                    <IconButton color="inherit" onClick={handleDrawerToggle} sx={{ mr: 2 }}><MenuIcon /></IconButton>
                    <Typography variant="h6" noWrap component="div" color="primary">EMS</Typography>
                    {location.pathname === '/employees' && (
                        <Search>
                            <SearchIconWrapper><SearchIcon sx={{color: 'text.secondary'}}/></SearchIconWrapper>
                            <StyledInputBase placeholder="Search employees..." onChange={(e) => onSearch(e.target.value)} />
                        </Search>
                    )}
                    <Box sx={{ flexGrow: 1 }} />
                    <IconButton color="inherit" onClick={handleSettingsClick}><SettingsIcon /></IconButton>
                    <Button color="inherit" onClick={onLogout}>Logout</Button>
                </Toolbar>
            </AppBar>
            
            <Drawer variant="permanent" open={isDrawerOpen}
                sx={{
                    width: isDrawerOpen ? drawerWidth : collapsedDrawerWidth,
                    flexShrink: 0,
                    transition: (theme) => theme.transitions.create('width'),
                    '& .MuiDrawer-paper': {
                        width: isDrawerOpen ? drawerWidth : collapsedDrawerWidth,
                        boxSizing: 'border-box',
                        ...glassmorphismStyle,
                        borderRight: 'none',
                        transition: (theme) => theme.transitions.create('width'),
                        overflowX: 'hidden'
                    },
                }}
            >
                <Toolbar />
                <List>
                    {menuItems.map((item) => (
                        <ListItem key={item.text} disablePadding sx={{ display: 'block' }}>
                            <ListItemButton component={Link} to={item.path} sx={{ minHeight: 48, justifyContent: 'initial', px: 2.5 }}>
                                <ListItemIcon sx={{ minWidth: 0, mr: isDrawerOpen ? 3 : 'auto', justifyContent: 'center', color: 'text.secondary' }}>{item.icon}</ListItemIcon>
                                <ListItemText primary={item.text} sx={{ opacity: isDrawerOpen ? 1 : 0, color: 'text.secondary' }} />
                            </ListItemButton>
                        </ListItem>
                    ))}
                </List>
            </Drawer>

            <Popover open={Boolean(settingsAnchor)} anchorEl={settingsAnchor} onClose={handleSettingsClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                PaperProps={{ sx: { ...glassmorphismStyle, p: 1, mt: 1, borderRadius: 2 } }}
            >
                <List dense>
                    {/* CORRECTED BACKGROUND BUTTON */}
                    <ListItemButton component="label">
                        <ListItemIcon sx={{minWidth: '40px'}}><WallpaperIcon /></ListItemIcon>
                        <ListItemText primary="Background" />
                        <input type="file" accept="image/*" hidden onChange={handleFileChange} />
                    </ListItemButton>
                    <ListItem>
                        <ListItemIcon sx={{minWidth: '40px'}} />
                        <ListItemText primary="Remove" />
                        <IconButton size="small" onClick={() => setBackgroundImage(null)}><DeleteIcon fontSize="small"/></IconButton>
                    </ListItem>
                    <Divider />
                    <ListItem>
                        <ListItemIcon sx={{minWidth: '40px'}}>{mode === 'dark' ? <Brightness7Icon /> : <Brightness4Icon />}</ListItemIcon>
                        <ListItemText primary="Theme" />
                        <Switch edge="end" onChange={toggleColorMode} checked={mode === 'dark'} />
                    </ListItem>
                    <ListItem>
                        <ListItemIcon sx={{minWidth: '40px'}}><ColorLensIcon /></ListItemIcon>
                        <ListItemText primary="Accent" />
                        <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)}
                            style={{ marginLeft: 'auto', backgroundColor: 'transparent', border: '1px solid grey', borderRadius: '4px', width: '32px', height: '20px', cursor: 'pointer' }}
                        />
                    </ListItem>
                </List>
            </Popover>

            <Box component="main" sx={{ flexGrow: 1, p: 3, width: `calc(100% - ${isDrawerOpen ? drawerWidth : collapsedDrawerWidth}px)` }}>
                <Toolbar />
                {children}
            </Box>
        </Box>
    );
};

export default Layout;