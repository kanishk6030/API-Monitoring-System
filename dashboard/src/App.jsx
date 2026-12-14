import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import Login from './components/Login';
import Register from './components/Register';
import OnboardSuperAdmin from './components/OnboardSuperAdmin';
import { authApi } from './api/api';
import { DashboardLayout } from './components/layout';
import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './contexts/ToastContext';
import ErrorBoundary from './components/ErrorBoundary';

const OverviewPage = lazy(() => import('./pages/OverviewPage').then(m => ({ default: m.OverviewPage })));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage').then(m => ({ default: m.AnalyticsPage })));
const EndpointsPage = lazy(() => import('./pages/EndpointsPage').then(m => ({ default: m.EndpointsPage })));
const ClientManagementPage = lazy(() => import('./pages/ClientManagementPage').then(m => ({ default: m.ClientManagementPage })));
const SystemHealthPage = lazy(() => import('./pages/SystemHealthPage').then(m => ({ default: m.SystemHealthPage })));
const SettingsPage = lazy(() => import('./pages/SettingsPage').then(m => ({ default: m.SettingsPage })));
// Disabled until matching backend APIs are available:
// const ApiLogsPage = lazy(() => import('./pages/ApiLogsPage').then(m => ({ default: m.ApiLogsPage })));
// const ProductPage = lazy(() => import('./pages/ProductPage').then(m => ({ default: m.ProductPage })));

const pageFallback = (
    <div style={{ height: '60vh', display: 'grid', placeItems: 'center' }}>Loading...</div>
);

function AuthGate() {
    const [isAuthenticated, setIsAuthenticated] = useState(null);
    const [authView, setAuthView] = useState('login');
    const queryClient = useQueryClient();

    useEffect(() => {
        const controller = new AbortController();
        authApi.getProfile({ signal: controller.signal })
            .then(() => setIsAuthenticated(true))
            .catch((err) => {
                if (err.name !== 'CanceledError' && err.name !== 'AbortError') {
                    setIsAuthenticated(false);
                }
            });
        return () => controller.abort();
    }, []);

    const handleLoginSuccess = () => setIsAuthenticated(true);

    const handleLogout = useCallback(async () => {
        try { await authApi.logout(); } catch { }
        queryClient.clear();
        setIsAuthenticated(false);
    }, [queryClient]);

    useEffect(() => {
        if (isAuthenticated !== true) return;
        const handle401 = () => {
            queryClient.clear();
            setIsAuthenticated(false);
        };
        window.addEventListener('auth:unauthorized', handle401);
        return () => window.removeEventListener('auth:unauthorized', handle401);
    }, [isAuthenticated, queryClient]);

    if (isAuthenticated === null) {
        return (
            <div style={{ height: '100vh', display: 'grid', placeItems: 'center' }}>
                Checking authentication...
            </div>
        );
    }

    if (!isAuthenticated) {
        if (authView === 'register') {
            return <Register onBackToLogin={() => setAuthView('login')} />;
        }
        if (authView === 'onboard') {
            return <OnboardSuperAdmin onBackToLogin={() => setAuthView('login')} onSuccess={handleLoginSuccess} />;
        }
        return <Login onLoginSuccess={handleLoginSuccess} onRegister={() => setAuthView('register')} onOnboard={() => setAuthView('onboard')} />;
    }

    return (
        <DashboardLayout onLogout={handleLogout}>
            <Suspense fallback={pageFallback}>
                <Routes>
                    <Route path="/" element={<OverviewPage />} />
                    <Route path="/settings" element={<SettingsPage />} />
                    <Route path="/traffic" element={<AnalyticsPage />} />
                    <Route path="/endpoints" element={<EndpointsPage />} />
                    <Route path="/status-codes" element={<SystemHealthPage />} />
                    {/* Disabled: no dedicated backend APIs for latency, raw API logs, or alerts. */}
                    {/* <Route path="/latency" element={<ProductPage type="latency" />} /> */}
                    {/* <Route path="/errors" element={<ApiLogsPage />} /> */}
                    {/* <Route path="/alerts" element={<ProductPage type="alerts" />} /> */}
                    <Route path="/api-keys" element={<ClientManagementPage />} />
                    {/* Disabled: no backend documentation API. */}
                    {/* <Route path="/docs" element={<ProductPage type="docs" />} /> */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </Suspense>
        </DashboardLayout>
    );
}

function App() {
    return (
        <ErrorBoundary>
            <ThemeProvider>
                <ToastProvider>
                    <BrowserRouter>
                        <AuthGate />
                    </BrowserRouter>
                </ToastProvider>
            </ThemeProvider>
        </ErrorBoundary>
    );
}

export default App;
