import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { EncodePage } from './pages/EncodePage';
import { DecodePage } from './pages/DecodePage';
import { HistoryPage } from './pages/HistoryPage';
import { Layout } from './components/Layout';

const ProtectedRoute = ({ children, allowedRole }: { children: React.ReactNode, allowedRole?: string }) => {
    const { user } = useAuth();
    if (!user) return <Navigate to="/login" replace />;
    if (allowedRole && user.role !== allowedRole) return <Navigate to="/" replace />;
    return <>{children}</>;
};

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/login" element={<LoginPage />} />
                    
                    <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
                        <Route index element={<DashboardPage />} />
                        <Route path="encode" element={<ProtectedRoute allowedRole="Pengirim"><EncodePage /></ProtectedRoute>} />
                        <Route path="decode" element={<ProtectedRoute allowedRole="Penerima"><DecodePage /></ProtectedRoute>} />
                        <Route path="history" element={<HistoryPage />} />
                    </Route>
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
