import { Navigate, Route, Routes } from 'react-router-dom'
import Signup from "./components/authentication/Signup"
import Login from './components/authentication/Login'
import Dashboard from "./components/dashboard/Dashboard"
import { useAuth } from '../authContext.jsx'

const ProtectedRoute = ({ children }) => {
  const { token, loading } = useAuth();

  if (loading) {
    return <div className="min-h-screen bg-gray-950 text-white grid place-items-center">Loading...</div>;
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

const PublicOnlyRoute = ({ children }) => {
  const { token, loading } = useAuth();

  if (loading) {
    return <div className="min-h-screen bg-gray-950 text-white grid place-items-center">Loading...</div>;
  }

  if (token) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const App = () => {
  return (
    <div>
      <Routes>
        <Route path="/signup" element={<PublicOnlyRoute><Signup /></PublicOnlyRoute>} />
        <Route path="/login" element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
        <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}

export default App
