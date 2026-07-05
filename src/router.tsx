import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LoginView from './views/LoginView';
import DashboardView from './views/DashboardView';
import ProjectLayout from './layouts/ProjectLayout';
import ProjectDetailsView from './views/ProjectDetailsView'; 

export default function Router() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Ruta pública para el inicio de sesión */}
        <Route path="/login" element={<LoginView />} />
        
        {/* Rutas privadas encapsuladas en la barra de navegación */}
        <Route element={<ProjectLayout />}>
          <Route path="/" element={<DashboardView />} />
          {/* 💡 ESTA LÍNEA SE ENCARGA DE DETECTAR EL ID Y LEVANTAR EL TABLERO */}
          <Route path="/projects/:projectId" element={<ProjectDetailsView />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}