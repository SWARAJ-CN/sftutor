import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { JourneyProvider } from './context/JourneyContext';
import ProtectedRoute from './components/ProtectedRoute';
import PublicOnly from './components/PublicOnly';
import AppLayout from './components/AppLayout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import FolderPage from './pages/FolderPage';
import LessonPage from './pages/LessonPage';
import JourneyPage from './pages/JourneyPage';
import NotFound from './pages/NotFound';

const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<PublicOnly />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route
              element={
                <JourneyProvider>
                  <AppLayout />
                </JourneyProvider>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="/folder/:folderId" element={<FolderPage />} />
              <Route path="/lesson/:lessonId" element={<LessonPage />} />
              <Route path="/journey" element={<JourneyPage />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
