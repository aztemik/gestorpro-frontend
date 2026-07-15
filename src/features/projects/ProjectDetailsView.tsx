import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { deleteProject, getProject, updateProject } from '../../api/projects';
import { deleteTask, getTasksByProject, updateTask } from '../../api/tasks';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import Modal from '../../components/ui/Modal';
import { PomodoroProvider, usePomodoro } from '../pomodoro/PomodoroContext';
import { Status, type Project, type Task } from '../../types';
import ProjectForm from './components/ProjectForm';
import TaskCard from './components/TaskCard';
import TaskFormModal from './components/TaskFormModal';

export default function ProjectDetailsView() {
  return (
    <PomodoroProvider>
      <ProjectDetailsViewInner />
    </PomodoroProvider>
  );
}

function ProjectDetailsViewInner() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();

  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal de crear/editar tarea (editingTask === null => modo creación)
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState(false);

  // Edición y eliminación del proyecto
  const [isEditProjectOpen, setIsEditProjectOpen] = useState(false);
  const [isDeleteProjectOpen, setIsDeleteProjectOpen] = useState(false);
  const [deletingProject, setDeletingProject] = useState(false);
  const [deleteProjectError, setDeleteProjectError] = useState('');

  const fetchData = async () => {
    if (!projectId) return;
    try {
      const [projectData, tasksData] = await Promise.all([
        getProject(projectId),
        getTasksByProject(projectId),
      ]);
      setProject(projectData);
      setTasks(tasksData);
    } catch (error) {
      console.error('Error cargando los datos del proyecto/tareas:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [projectId]);

  const { config, setConfig, clear } = usePomodoro();

  // El Pomodoro se quita automáticamente cuando la tarea pasa a "completed".
  useEffect(() => {
    tasks.forEach((t) => {
      if (t.status === Status.COMPLETED) clear(t.id);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tasks]);

  const handleStartTask = async (task: Task) => {
    try {
      await updateTask(task.id, { status: Status.IN_PROGRESS });
      fetchData();
    } catch (error) {
      console.error('Error al iniciar la tarea:', error);
    }
  };

  // Drag & drop entre columnas del Kanban
  const [dragOverStatus, setDragOverStatus] = useState<Status | null>(null);

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>, targetStatus: Status) => {
    e.preventDefault();
    setDragOverStatus(null);
    const taskId = e.dataTransfer.getData('text/plain');
    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.status === targetStatus) return;

    const tareasPrevias = tasks;
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status: targetStatus } : t)));

    try {
      await updateTask(taskId, { status: targetStatus });
    } catch (error) {
      console.error('Error al mover la tarea:', error);
      setTasks(tareasPrevias);
      alert('No se pudo mover la tarea.');
    }
  };

  const openCreateTask = () => {
    setEditingTask(null);
    setIsTaskModalOpen(true);
  };

  const openEditTask = (task: Task) => {
    setEditingTask(task);
    setIsTaskModalOpen(true);
  };

  const handleConfirmDeleteTask = async () => {
    if (!taskToDelete) return;
    setDeletingTask(true);
    try {
      await deleteTask(taskToDelete.id);
      setTaskToDelete(null);
      fetchData();
    } catch (error: any) {
      console.error('Error al eliminar tarea:', error.response?.data || error);
      alert('No se pudo eliminar la tarea.');
    } finally {
      setDeletingTask(false);
    }
  };

  const handleConfirmDeleteProject = async () => {
    if (!project) return;
    setDeletingProject(true);
    setDeleteProjectError('');
    try {
      await deleteProject(project.id);
      navigate('/');
    } catch (error: any) {
      setDeleteProjectError(
        error.response?.data?.message || 'No se pudo eliminar el proyecto. Verifica que no tenga tareas asociadas.'
      );
    } finally {
      setDeletingProject(false);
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
  const tareasPendientes = tasks.filter((t) => t.status === Status.PENDING);
  const tareasEnProgreso = tasks.filter((t) => t.status === Status.IN_PROGRESS);
  const tareasCompletadas = tasks.filter((t) => t.status === Status.COMPLETED);

  const renderColumna = (
    titulo: string,
    dotClass: string,
    badgeClass: string,
    lista: Task[],
    vacio: string,
    status: Status
  ) => (
    <div
      onDragEnter={(e) => {
        e.preventDefault();
        setDragOverStatus(status);
      }}
      onDragOver={(e) => e.preventDefault()}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          setDragOverStatus((prev) => (prev === status ? null : prev));
        }
      }}
      onDrop={(e) => handleDrop(e, status)}
      className={`border p-4 rounded-2xl flex flex-col gap-4 min-h-[300px] transition-colors ${
        dragOverStatus === status ? 'bg-indigo-50 border-indigo-300' : 'bg-slate-50 border-slate-200'
      }`}
    >
      <div className="flex justify-between items-center px-1">
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${dotClass}`} />
          <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide">{titulo}</h3>
        </div>
        <span className={`text-xs px-2 py-0.5 rounded-md font-bold ${badgeClass}`}>{lista.length}</span>
      </div>
      <div className="flex flex-col gap-3 max-h-[600px] overflow-y-auto">
        {lista.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-10 italic">{vacio}</p>
        ) : (
          lista.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={openEditTask}
              onDelete={setTaskToDelete}
              onStart={handleStartTask}
            />
          ))
        )}
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans relative">
      {/* Encabezado */}
      <div className="mb-10 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <Link to="/" className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors uppercase tracking-wider">
            ← Volver a Mis Proyectos
          </Link>
          <div className="flex items-center gap-2 mt-3">
            <span className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: project.color || '#4f46e5' }} />
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">{project.name}</h1>
            {project.isFavorite && <span title="Proyecto favorito">⭐</span>}
          </div>
          <p className="text-slate-600 mt-2 max-w-2xl text-sm leading-relaxed">{project.description}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setIsEditProjectOpen(true)}
            className="bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 font-bold text-sm px-4 py-3 rounded-xl shadow-sm transition"
            title="Editar proyecto"
          >
            ✏️ Editar
          </button>
          <button
            onClick={() => setIsDeleteProjectOpen(true)}
            className="bg-white text-rose-600 border border-rose-200 hover:bg-rose-50 font-bold text-sm px-4 py-3 rounded-xl shadow-sm transition"
            title="Eliminar proyecto"
          >
            🗑️ Eliminar
          </button>
          <button
            onClick={openCreateTask}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm px-5 py-3 rounded-xl shadow-md transition"
          >
            ➕ Añadir Tarea
          </button>
        </div>
      </div>

      {/* Tablero Kanban */}
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <h2 className="text-xl font-extrabold text-slate-800 tracking-tight">📋 Tablero de Trabajo (Kanban)</h2>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 bg-white border border-slate-200 rounded-full px-3 py-1.5" title="Configuración del Pomodoro">
            <span>⏱️</span>
            <input
              type="number"
              min={1}
              value={config.workMinutes}
              onChange={(e) => setConfig({ ...config, workMinutes: Math.max(1, Number(e.target.value) || 1) })}
              className="w-9 text-center bg-transparent focus:outline-none"
              title="Minutos de trabajo"
            />
            <span>/</span>
            <input
              type="number"
              min={1}
              value={config.breakMinutes}
              onChange={(e) => setConfig({ ...config, breakMinutes: Math.max(1, Number(e.target.value) || 1) })}
              className="w-9 text-center bg-transparent focus:outline-none"
              title="Minutos de descanso"
            />
            <span>min</span>
          </div>
          <span className="text-xs bg-slate-200 text-slate-700 px-3 py-1 rounded-full font-semibold">
            {tasks.length} tareas en este proyecto
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {renderColumna('Por Hacer', 'bg-slate-400', 'bg-slate-200 text-slate-700', tareasPendientes, 'No hay tareas pendientes', Status.PENDING)}
        {renderColumna('En Desarrollo', 'bg-indigo-500', 'bg-indigo-100 text-indigo-700', tareasEnProgreso, 'No hay tareas en progreso', Status.IN_PROGRESS)}
        {renderColumna('Terminado', 'bg-emerald-500', 'bg-emerald-100 text-emerald-700', tareasCompletadas, 'No hay tareas terminadas', Status.COMPLETED)}
      </div>

      {/* Crear / Editar Tarea */}
      {projectId && (
        <TaskFormModal
          open={isTaskModalOpen}
          projectId={projectId}
          task={editingTask}
          onClose={() => setIsTaskModalOpen(false)}
          onSaved={fetchData}
        />
      )}

      {/* Confirmación de borrado de tarea */}
      <ConfirmDialog
        open={!!taskToDelete}
        title="Eliminar tarea"
        message={`¿Seguro que quieres eliminar la tarea "${taskToDelete?.name}"? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        confirmingLabel="Eliminando..."
        confirming={deletingTask}
        onConfirm={handleConfirmDeleteTask}
        onCancel={() => setTaskToDelete(null)}
      />

      {/* Editar Proyecto */}
      <Modal open={isEditProjectOpen} onClose={() => setIsEditProjectOpen(false)} title="✏️ Editar Proyecto" maxWidthClassName="max-w-2xl">
        <div className="p-6 sm:p-8">
          <ProjectForm
            submitLabel="Guardar Cambios"
            submittingLabel="Guardando..."
            onCancel={() => setIsEditProjectOpen(false)}
            initialValues={{
              name: project.name,
              description: project.description ?? '',
              color: project.color ?? '#4f46e5',
              status: project.status,
              priority: project.priority,
              isFavorite: project.isFavorite,
              startDate: project.startDate?.slice(0, 10) ?? '',
              endDate: project.endDate?.slice(0, 10) ?? '',
              assignedTime: project.assignedTime ? String(project.assignedTime) : '',
              image: project.image ?? '',
              tagIds: project.tags?.map((t) => t.id) ?? [],
            }}
            onSubmit={async (payload) => {
              const actualizado = await updateProject(project.id, payload);
              setProject(actualizado);
              setIsEditProjectOpen(false);
            }}
          />
        </div>
      </Modal>

      {/* Confirmación de borrado de proyecto */}
      <ConfirmDialog
        open={isDeleteProjectOpen}
        title="Eliminar proyecto"
        message={
          tasks.length > 0
            ? `Este proyecto tiene ${tasks.length} tarea(s) asociada(s). Debes eliminarlas o reasignarlas antes de poder borrar el proyecto.`
            : `¿Seguro que quieres eliminar "${project.name}"? Esta acción no se puede deshacer.`
        }
        confirmLabel={tasks.length > 0 ? 'Entendido' : 'Eliminar'}
        confirmingLabel="Eliminando..."
        confirming={deletingProject}
        onConfirm={tasks.length > 0 ? () => setIsDeleteProjectOpen(false) : handleConfirmDeleteProject}
        onCancel={() => setIsDeleteProjectOpen(false)}
      />
      {deleteProjectError && (
        <div className="fixed bottom-6 right-6 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl shadow-lg z-50">
          {deleteProjectError}
        </div>
      )}
    </div>
  );
}
