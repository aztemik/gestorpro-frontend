import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getProjects } from '../../api/projects';
import { Priority, type Project } from '../../types';
import { PRIORITY_BADGE_CLASS, PRIORITY_LABEL } from '../../lib/labels';
import { resolveProjectImageUrl } from '../../lib/media';

const PAGE_SIZE = 6;
// Límite alto usado solo para las estadísticas globales del hero (total real, no de la página actual).
const STATS_FETCH_LIMIT = 1000;

export default function DashboardView() {
  const [proyectos, setProyectos] = useState<Project[]>([]);
  const [todosLosProyectos, setTodosLosProyectos] = useState<Project[]>([]);
  const [offset, setOffset] = useState<number>(0);
  const [hasNext, setHasNext] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [changingPage, setChangingPage] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  // 🔄 Petición para traer los datos reales del Backend cuando carga el componente
  useEffect(() => {
    const cargarInicial = async () => {
      try {
        setLoading(true);
        const [pagina, completos] = await Promise.all([
          getProjects({ limit: PAGE_SIZE, offset: 0 }),
          getProjects({ limit: STATS_FETCH_LIMIT, offset: 0 }),
        ]);
        setProyectos(pagina);
        setHasNext(pagina.length === PAGE_SIZE);
        setTodosLosProyectos(completos);
      } catch (err) {
        console.error(err);
        setError('No se pudieron cargar los proyectos de la API.');
      } finally {
        setLoading(false);
      }
    };
    cargarInicial();
  }, []);

  const irAPagina = async (nuevoOffset: number) => {
    setChangingPage(true);
    try {
      const data = await getProjects({ limit: PAGE_SIZE, offset: nuevoOffset });
      setProyectos(data);
      setOffset(nuevoOffset);
      setHasNext(data.length === PAGE_SIZE);
    } catch (err) {
      console.error(err);
      setError('No se pudo cambiar de página.');
    } finally {
      setChangingPage(false);
    }
  };

  const paginaActual = Math.floor(offset / PAGE_SIZE) + 1;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <p className="text-lg font-semibold text-slate-600 animate-pulse">Cargando tus proyectos reales...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      {/* HERO */}
      <div className="bg-gradient-to-r from-indigo-700 via-violet-700 to-blue-700">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div>
              <h1 className="text-5xl font-black text-white">
                Mis Proyectos
              </h1>
              <p className="text-indigo-100 mt-3">
                Panel general del equipo de desarrollo conectado a la Base de Datos.
              </p>
            </div>

            {/* 💡 CORREGIDO: Ahora es un Link real que te redirige al formulario de creación */}
            <Link 
              to="/projects/create" 
              className="mt-6 md:mt-0 bg-white text-indigo-700 font-bold px-6 py-3 rounded-xl shadow-lg hover:bg-slate-100 transition inline-block text-center"
            >
              ✨ Nuevo Proyecto
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">

        {error && (
          <div className="bg-red-100 border border-red-300 text-red-700 rounded-xl p-4 mb-8">
            {error}
          </div>
        )}

        {/* Estadísticas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-white rounded-2xl shadow-md p-6">
            <p className="text-slate-500">📁 Total de proyectos</p>
            <h2 className="text-4xl font-black mt-2">
              {todosLosProyectos.length}
            </h2>
          </div>

          <div className="bg-white rounded-2xl shadow-md p-6">
            <p className="text-slate-500">⭐ Prioridad Alta</p>
            <h2 className="text-4xl font-black mt-2 text-red-500">
              {todosLosProyectos.filter(p => p.priority === Priority.HIGH).length}
            </h2>
          </div>

          <div className="bg-white rounded-2xl shadow-md p-6">
            <p className="text-slate-500">👤 Líderes</p>
            <h2 className="text-4xl font-black mt-2">
              {new Set(todosLosProyectos.map(p => p.user?.fullName).filter(Boolean)).size}
            </h2>
          </div>
        </div>

        <h2 className="text-2xl font-bold text-slate-800 mb-6">
          Lista de proyectos
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {proyectos.map((proyecto) => {
            const urlImagen =
              resolveProjectImageUrl(proyecto.image) ??
              'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=600&q=80'; // Fallback estético si no hay imagen

            return (
              <div
                key={proyecto.id}
                className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl hover:-translate-y-2 transition duration-300 flex flex-col justify-between"
              >
                <div>
                  {/* Barra de color superior */}
                  <div
                    className="h-3"
                    style={{ backgroundColor: proyecto.color || "#4f46e5" }}
                  />

                  {/* 🖼️ SECCIÓN DE IMAGEN INCORPORADA */}
                  <div className="h-44 w-full bg-slate-200 overflow-hidden relative">
                    <img 
                      src={urlImagen} 
                      alt={proyecto.name} 
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        // Respaldo por si el backend no encuentra la imagen física en /static
                        e.currentTarget.src = 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=600&q=80';
                      }}
                    />
                  </div>

                  <div className="p-6">
                    <div className="flex justify-between items-center">
                      <span className={`text-xs font-bold px-3 py-1 rounded-full uppercase ${PRIORITY_BADGE_CLASS[proyecto.priority]}`}>
                        {PRIORITY_LABEL[proyecto.priority]}
                      </span>
                      <span className="text-2xl">📁</span>
                    </div>

                    <h3 className="text-xl font-bold mt-4 line-clamp-1">
                      {proyecto.name}
                    </h3>

                    <p className="text-slate-500 mt-2 text-sm line-clamp-3 min-h-[60px]">
                      {proyecto.description}
                    </p>

                    <div className="mt-4">
                      <p className="text-xs text-slate-400 mb-1">
                        Líder del proyecto
                      </p>
                      <p className="text-sm font-semibold text-slate-700">
                        {proyecto.user?.fullName || "Usuario asignado"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50 px-6 py-4 flex justify-end border-t border-slate-100">
                  <Link
                    to={`/projects/${proyecto.id}`}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-xl font-semibold text-sm transition"
                  >
                    Ver tablero →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-center gap-4 mt-10">
          <button
            onClick={() => irAPagina(Math.max(0, offset - PAGE_SIZE))}
            disabled={offset === 0 || changingPage}
            className="bg-white border border-slate-300 text-slate-700 font-bold px-5 py-2.5 rounded-xl shadow-sm hover:bg-slate-50 transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            ← Anterior
          </button>
          <span className="text-sm font-semibold text-slate-500">Página {paginaActual}</span>
          <button
            onClick={() => irAPagina(offset + PAGE_SIZE)}
            disabled={!hasNext || changingPage}
            className="bg-white border border-slate-300 text-slate-700 font-bold px-5 py-2.5 rounded-xl shadow-sm hover:bg-slate-50 transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Siguiente →
          </button>
        </div>

      </div>
    </div>
  );
}