import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../lib/axios';

interface Task {
  id: string;
  name: string;
  description: string;
  status: string | number;
  priority: string | number;
}

interface ProjectData {
  id: string;
  name: string;
  description: string;
}

export default function ProjectDetailsView() {
  const { projectId } = useParams<{ projectId: string }>();
  const [project, setProject] = useState<ProjectData | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]); // Estado exclusivo para almacenar las tareas de la API
  const [loading, setLoading] = useState(true);

  // Estados para controlar el Modal Flotante de nueva tarea
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskName, setTaskName] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [taskPriority, setTaskPriority] = useState('2'); // Por defecto '2' (Media) igual que Postman
  const [formSubmitting, setFormSubmitting] = useState(false);

  // Función para obtener los detalles del proyecto y sus tareas asociadas
  const fetchData = async () => {
    try {
      const token = localStorage.getItem('AUTH_TOKEN');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      // 1. Consultar el proyecto por ID
      const projectResponse = await api.get(`/projects/${projectId}`, { headers });
      setProject(projectResponse.data);

      // 2. Consultar las tareas filtradas por projectId usando los Query Params exactos de Postman
      const tasksResponse = await api.get(`/tasks?projectId=${projectId}`, { headers });
      
      // Manejar la respuesta tanto si viene directo un arreglo como si viene paginado
      const listaTareas = Array.isArray(tasksResponse.data) 
        ? tasksResponse.data 
        : (tasksResponse.data?.data || tasksResponse.data?.results || []);
        
      setTasks(listaTareas);
    } catch (error) {
      console.error('Error cargando los datos del proyecto/tareas:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (projectId) fetchData();
  }, [projectId]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskName.trim()) return alert('El nombre de la tarea es obligatorio');

    try {
      setFormSubmitting(true);
      const token = localStorage.getItem('AUTH_TOKEN');

      if (!token) {
        alert('No se encontró un token activo. Por favor, inicia sesión nuevamente.');
        return;
      }

      // Payload idéntico al ejemplo estructurado en tu Postman
      const taskPayload = {
        name: taskName,
        description: taskDescription,
        status: 'pending', 
        priority: Number(taskPriority), 
        projectId: projectId
      };

      await api.post('/tasks', taskPayload, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      // Limpiar campos y cerrar modal
      setTaskName('');
      setTaskDescription('');
      setTaskPriority('2');
      setIsModalOpen(false);

      // Sincronizar inmediatamente la pantalla cargando los datos actualizados
      fetchData();
    } catch (error: any) {
      console.error('Error al crear tarea:', error.response?.data || error);
      alert(`Error al guardar: ${error.response?.data?.message || 'Revisa el formato de envío.'}`);
    } finally {
      setFormSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-10 text-center text-slate-500 animate-pulse font-sans">
        Cargando espacio de trabajo...
      </div>
    );
  }

  if (!project) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-10 text-center text-red-500 font-sans">
        No se encontró el proyecto solicitado. <Link to="/" className="underline text-indigo-600">Volver</Link>
      </div>
    );
  }

  // 📋 Clasificación en columnas según el 'status' devuelto por el Backend
  const tareasPendientes = tasks.filter(t => {
    const s = String(t.status).toLowerCase();
    return s === 'pending' || s === 'pendiente' || s === '0' || s === '';
  });

  const tareasEnProgreso = tasks.filter(t => {
    const s = String(t.status).toLowerCase();
    return s === 'inprogress' || s === 'in-progress' || s === 'en_progreso' || s === '1';
  });

  const tareasCompletadas = tasks.filter(t => {
    const s = String(t.status).toLowerCase();
    return s === 'completed' || s === 'completada' || s === '2';
  });

  const renderCardTarea = (task: Task) => {
    const pStr = String(task.priority);
    const esAlta = pStr === '3' || pStr === 'HIGH' || pStr === '0';
    
    let priorityLabel = 'MEDIA';
    if (pStr === '1' || pStr === 'LOW') priorityLabel = 'BAJA';
    if (pStr === '2' || pStr === 'MEDIUM') priorityLabel = 'MEDIA';
    if (pStr === '3' || pStr === 'HIGH') priorityLabel = 'ALTA';
    if (pStr === '0' || pStr === 'CRITICAL') priorityLabel = 'URGENTE';

    return (
      <div key={task.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between border-l-4" style={{ borderLeftColor: esAlta ? '#ef4444' : '#3b82f6' }}>
        <div>
          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${esAlta ? 'bg-red-50 text-red-700 border border-red-100' : 'bg-slate-100 text-slate-600'}`}>
            {priorityLabel}
          </span>
          <h4 className="text-sm font-bold text-slate-800 mt-2 tracking-tight">{task.name}</h4>
          <p className="text-slate-500 text-xs mt-1 line-clamp-2">{task.description || 'Sin descripción'}</p>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans relative">
      {/* Encabezado */}
      <div className="mb-10 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <Link to="/" className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors uppercase tracking-wider">
            ← Volver a Mis Proyectos
          </Link>
          <h1 className="text-3xl font-black text-slate-900 mt-3 tracking-tight">{project.name}</h1>
          <p className="text-slate-600 mt-2 max-w-2xl text-sm leading-relaxed">{project.description}</p>
        </div>
        
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm px-5 py-3 rounded-xl shadow-md transition shrink-0"
        >
          ➕ Añadir Tarea
        </button>
      </div>

      {/* Tablero Kanban */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-extrabold text-slate-800 tracking-tight">📋 Tablero de Trabajo (Kanban)</h2>
        <span className="text-xs bg-slate-200 text-slate-700 px-3 py-1 rounded-full font-semibold">
          {tasks.length} tareas en este proyecto
        </span>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Columna Por Hacer */}
        <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl flex flex-col gap-4 min-h-[300px]">
          <div className="flex justify-between items-center px-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
              <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide">Por Hacer</h3>
            </div>
            <span className="bg-slate-200 text-slate-700 text-xs px-2 py-0.5 rounded-md font-bold">{tareasPendientes.length}</span>
          </div>
          <div className="flex flex-col gap-3 max-h-[600px] overflow-y-auto">
            {tareasPendientes.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-10 italic">No hay tareas pendientes</p>
            ) : (
              tareasPendientes.map(renderCardTarea)
            )}
          </div>
        </div>

        {/* Columna En Desarrollo */}
        <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl flex flex-col gap-4 min-h-[300px]">
          <div className="flex justify-between items-center px-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
              <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide">En Desarrollo</h3>
            </div>
            <span className="bg-indigo-100 text-indigo-700 text-xs px-2 py-0.5 rounded-md font-bold">{tareasEnProgreso.length}</span>
          </div>
          <div className="flex flex-col gap-3 max-h-[600px] overflow-y-auto">
            {tareasEnProgreso.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-10 italic">No hay tareas en progreso</p>
            ) : (
              tareasEnProgreso.map(renderCardTarea)
            )}
          </div>
        </div>

        {/* Columna Terminado */}
        <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl flex flex-col gap-4 min-h-[300px]">
          <div className="flex justify-between items-center px-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide">Terminado</h3>
            </div>
            <span className="bg-emerald-100 text-emerald-700 text-xs px-2 py-0.5 rounded-md font-bold">{tareasCompletadas.length}</span>
          </div>
          <div className="flex flex-col gap-3 max-h-[600px] overflow-y-auto">
            {tareasCompletadas.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-10 italic">No hay tareas terminadas</p>
            ) : (
              tareasCompletadas.map(renderCardTarea)
            )}
          </div>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-100 overflow-hidden">
            <div className="bg-slate-900 px-6 py-4 flex justify-between items-center">
              <h3 className="text-base font-bold text-white">✨ Añadir Nueva Tarea</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white text-lg">✕</button>
            </div>
            
            <form onSubmit={handleCreateTask} className="p-6 flex flex-col gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Nombre de la Tarea *</label>
                <input 
                  type="text" 
                  value={taskName}
                  onChange={(e) => setTaskName(e.target.value)}
                  placeholder="Ej: Diseñar Base de Datos"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Descripción</label>
                <textarea 
                  value={taskDescription}
                  onChange={(e) => setTaskDescription(e.target.value)}
                  placeholder="Explica brevemente los entregables..."
                  rows={3}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Prioridad</label>
                <select 
                  value={taskPriority}
                  onChange={(e) => setTaskPriority(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="1">Baja (LOW)</option>
                  <option value="2">Media (MEDIUM)</option>
                  <option value="3">Alta (HIGH)</option>
                  <option value="0">Urgente (CRITICAL)</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-2 border-t border-slate-100 mt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-semibold text-slate-500 hover:text-slate-700">
                  Cancelar
                </button>
                <button type="submit" className="px-4 py-2 text-sm font-bold bg-indigo-600 text-white rounded-lg shadow" disabled={formSubmitting}>
                  {formSubmitting ? 'Guardando...' : 'Guardar Tarea'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}