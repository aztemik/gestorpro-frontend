import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LoginView from './features/auth/LoginView';
import DashboardView from './features/projects/DashboardView';
import ProjectCreateView from './features/projects/ProjectCreateView';
import ProjectDetailsView from './features/projects/ProjectDetailsView';
import ProjectLayout from './layouts/ProjectLayout';

export default function Router() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Ruta pública para el inicio de sesión */}
        <Route path="/login" element={<LoginView />} />

        {/* Rutas privadas encapsuladas en la barra de navegación */}
        <Route element={<ProjectLayout />}>
          <Route path="/" element={<DashboardView />} />
          {/* 💡 Ruta estática: debe registrarse para que no la capture ":projectId" */}
          <Route path="/projects/create" element={<ProjectCreateView />} />
          <Route path="/projects/:projectId" element={<ProjectDetailsView />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}