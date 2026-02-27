import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import StockProfile from './pages/StockProfile';
import Watchlist from './pages/Watchlist';
import Discovery from './pages/Discovery';
import Portfolio from './pages/Portfolio';
import Login from './pages/Login';

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="*" element={
                        <ProtectedRoute>
                            <Layout>
                                <Routes>
                                    <Route path="/" element={<Dashboard />} />
                                    <Route path="/stock/:ticker" element={<StockProfile />} />
                                    <Route path="/watchlist" element={<Watchlist />} />
                                    <Route path="/discover" element={<Discovery />} />
                                    <Route path="/portfolio" element={<Portfolio />} />
                                    <Route path="*" element={<Navigate to="/" replace />} />
                                </Routes>
                            </Layout>
                        </ProtectedRoute>
                    } />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;
