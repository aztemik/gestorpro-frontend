import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LoginView from './features/auth/LoginView';
import RegisterView from './features/auth/RegisterView';
import DashboardView from './features/projects/DashboardView';
import ProjectCreateView from './features/projects/ProjectCreateView';
import ProjectDetailsView from './features/projects/ProjectDetailsView';
import TagsAdminView from './features/tags/TagsAdminView';
import ProjectLayout from './layouts/ProjectLayout';

export default function Router() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rutas públicas de autenticación */}
        <Route path="/login" element={<LoginView />} />
        <Route path="/register" element={<RegisterView />} />

        {/* Rutas privadas encapsuladas en la barra de navegación */}
        <Route element={<ProjectLayout />}>
          <Route path="/" element={<DashboardView />} />
          {/* 💡 Ruta estática: debe registrarse para que no la capture ":projectId" */}
          <Route path="/projects/create" element={<ProjectCreateView />} />
          <Route path="/projects/:projectId" element={<ProjectDetailsView />} />
          <Route path="/tags" element={<TagsAdminView />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}