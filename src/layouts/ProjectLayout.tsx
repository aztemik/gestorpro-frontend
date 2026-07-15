import { useState, useEffect } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import api from '../api/client';

interface UserProfile {
  fullName: string;
  email: string;
  roles: string[];
}

export default function ProjectLayout() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const obtenerPerfilUsuario = async () => {
      try {
        // Buscamos el token guardado en el inicio de sesión
        const token = localStorage.getItem('AUTH_TOKEN');
        if (!token) {
          navigate('/login');
          return;
        }

        // 💡 Hacemos la petición a la ruta de verificación del Backend de tu compañero
        // Nota: Si la ruta exacta de tu compañero varía (ej: /auth/profile), puedes ajustarla aquí.
        const { data } = await api.get('/auth/check-status', {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        setUser(data);
      } catch (error) {
        console.error('Error al validar sesión:', error);
        // Opcional: Descomenta la línea de abajo si deseas obligar a loguearse si expira el token
        // navigate('/login');
      }
    };

    obtenerPerfilUsuario();
  }, [navigate]);

  // Lógica para las iniciales del Avatar circular
  const obtenerIniciales = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const nombreMostrar = user?.fullName || 'Michael León';
  const rolesMostrar = user?.roles && user.roles.length > 0 
    ? user.roles.join(', ') 
    : 'Desarrollador Frontend'; // Fallback por defecto si no ha cargado

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col antialiased font-sans">
      {/* Navbar Superior */}
      <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center gap-2">
            <Link to="/" className="text-xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
              ⚡ GESTORPRO
            </Link>
          </div>

          {/* Menú derecho */}
          <div className="flex items-center gap-6">
            <Link to="/tags" className="text-sm font-semibold text-slate-400 hover:text-white transition-colors">
              🏷️ Etiquetas
            </Link>

            <button className="relative text-slate-400 hover:text-white transition-colors">
              <span className="text-xl">🔔</span>
              <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-rose-500 ring-2 ring-slate-900" />
            </button>

            <div className="flex items-center gap-3 border-l border-slate-800 pl-6">
              {/* 💡 Avatar Dinámico con Iniciales reales de la Base de Datos */}
              <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center font-bold text-sm text-white shadow-sm uppercase">
                {obtenerIniciales(nombreMostrar)}
              </div>
              
              <div className="hidden sm:block text-left">
                {/* Nombre Dinámico */}
                <p className="text-sm font-semibold text-slate-200">
                  {nombreMostrar}
                </p>
                
                {/* 💡 Roles Dinámicos de la API formateados */}
                <p className="text-xs text-slate-400 capitalize">
                  {rolesMostrar.replace('-', ' ')}
                </p>
              </div>

              {/* Botón rápido de cerrar sesión */}
              <button
                onClick={() => {
                  localStorage.removeItem('AUTH_TOKEN');
                  navigate('/login');
                }}
                className="flex items-center gap-1.5 rounded-md py-1.5 px-2.5 ml-2 text-xs font-medium text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 transition-colors cursor-pointer"
                title="Cerrar sesión"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                <span className="hidden sm:inline">Salir</span>
              </button>
            </div>
          </div>

        </div>
      </header>

      {/* Contenido dinámico de las pantallas (Dashboard, Tableros, etc.) */}
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}