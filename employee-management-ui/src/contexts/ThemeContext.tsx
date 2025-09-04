import React, { createContext, useState, useMemo, ReactNode, useEffect } from 'react';
import { createTheme, ThemeProvider as MuiThemeProvider, PaletteOptions } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';

interface ThemeContextType {
    toggleColorMode: () => void;
    setAccentColor: (color: string) => void;
    setBackgroundImage: (file: File | null) => void;
    mode: 'light' | 'dark';
    accentColor: string;
    backgroundImage: string | null;
}

export const ThemeContext = createContext<ThemeContextType>({
    toggleColorMode: () => {},
    setAccentColor: () => {},
    setBackgroundImage: () => {},
    mode: 'dark',
    accentColor: '#90caf9',
    backgroundImage: null,
});

interface CustomThemeProviderProps {
    children: ReactNode;
}

export const CustomThemeProvider: React.FC<CustomThemeProviderProps> = ({ children }) => {
    const [mode, setMode] = useState<'light' | 'dark'>('dark');
    const [accentColor, setAccentColor] = useState<string>('#90caf9');
    const [backgroundImage, setBgImage] = useState<string | null>(null);

    useEffect(() => {
        const savedMode = localStorage.getItem('themeMode') as 'light' | 'dark';
        const savedAccent = localStorage.getItem('accentColor');
        const savedBg = localStorage.getItem('backgroundImage');
        if (savedMode) setMode(savedMode);
        if (savedAccent) setAccentColor(savedAccent);
        if (savedBg) setBgImage(savedBg);
    }, []);

    const themeControls = useMemo(
        () => ({
            toggleColorMode: () => {
                const newMode = mode === 'light' ? 'dark' : 'light';
                setMode(newMode);
                localStorage.setItem('themeMode', newMode);
            },
            setAccentColor: (color: string) => {
                setAccentColor(color);
                localStorage.setItem('accentColor', color);
            },
            setBackgroundImage: (file: File | null) => {
                if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                        // Convert image to a Base64 string for reliable storage
                        const base64String = reader.result as string;
                        setBgImage(base64String);
                        localStorage.setItem('backgroundImage', base64String);
                    };
                    reader.readAsDataURL(file);
                } else {
                    setBgImage(null);
                    localStorage.removeItem('backgroundImage');
                }
            }
        }),
        [mode],
    );

    const theme = useMemo(() => {
        // This new palette is the key to fixing all visibility and color issues.
        const palette: PaletteOptions = {
            mode,
            primary: { main: accentColor }, // Used for buttons, switches, etc.
            text: {
                // The accent color is now the primary text color.
                primary: accentColor, 
                // Secondary text will adapt for contrast.
                secondary: mode === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
            },
            background: {
                default: mode === 'dark' ? '#0a0a0a' : '#f0f2f5',
                // Make Paper components transparent to show the background
                paper: 'transparent', 
            },
        };

        return createTheme({ palette });
    }, [mode, accentColor]);

    return (
        <ThemeContext.Provider value={{ ...themeControls, mode, accentColor, backgroundImage }}>
            <MuiThemeProvider theme={theme}>
                <CssBaseline />
                {children}
            </MuiThemeProvider>
        </ThemeContext.Provider>
    );
};