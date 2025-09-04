import React from 'react';
import { CustomThemeProvider } from './contexts/ThemeContext';
import MainApp from './MainApp';

function App() {
  return (
    <CustomThemeProvider>
      <MainApp />
    </CustomThemeProvider>
  );
}

export default App;