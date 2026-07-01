import { BrowserRouter as Router } from 'react-router-dom';
import AppRoutes from './routes/AppRoutes';
import Snackbar from './components/layout/Snackbar';
import AuthBootstrap from './components/layout/AuthBootstrap';
import ErrorBoundary from './components/layout/ErrorBoundary';
import { ThemeProvider } from './contexts/ThemeContext';

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthBootstrap>
          <Router>
            <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
              <AppRoutes />
              <Snackbar />
            </div>
          </Router>
        </AuthBootstrap>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
