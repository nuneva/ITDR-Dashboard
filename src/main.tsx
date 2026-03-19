import React from 'react'
import ReactDOM from 'react-dom/client'
import { ThemeProvider } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import App from './App'
import { lightTheme, darkTheme } from './theme'
import { AppContextProvider, useAppContext } from './context/AppContext'
import 'bootstrap-icons/font/bootstrap-icons.css'

function ThemedApp() {
  const { themeMode } = useAppContext();
  return (
    <ThemeProvider theme={themeMode === 'dark' ? darkTheme : lightTheme}>
      <CssBaseline />
      <App />
    </ThemeProvider>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppContextProvider>
      <ThemedApp />
    </AppContextProvider>
  </React.StrictMode>,
)
