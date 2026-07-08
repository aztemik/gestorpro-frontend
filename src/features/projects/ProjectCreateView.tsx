import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createProject } from '../../api/projects';
import { PRIORITY_LABEL, STATUS_LABEL } from '../../lib/labels';
import { Priority, Status } from '../../types';
import ProjectForm, { type ProjectFormValues } from './components/ProjectForm';

export default function ProjectCreateView() {
  const navigate = useNavigate();
  const [preview, setPreview] = useState<ProjectFormValues | null>(null);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans">
      <Link to="/" className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors uppercase tracking-wider">
        ← Volver a Mis Proyectos
      </Link>

      <div className="mt-3 mb-8">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">✨ Nuevo Proyecto</h1>
        <p className="text-slate-500 mt-2 text-sm">Define el alcance, prioridad y equipo de tu próximo proyecto.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
          <ProjectForm
            submitLabel="Crear Proyecto"
            submittingLabel="Creando..."
            onCancel={() => navigate('/')}
            onValuesChange={setPreview}
            onSubmit={async (payload) => {
              const proyecto = await createProject(payload);
              navigate(`/projects/${proyecto.id}`);
            }}
          />
        </div>

        {/* Vista previa en vivo */}
        <div className="lg:sticky lg:top-24">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Vista previa</p>
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-slate-100">
            <div className="h-3" style={{ backgroundColor: preview?.color || '#4f46e5' }} />
            <div className="p-6">
              <div className="flex justify-between items-center">
                <span className="bg-indigo-100 text-indigo-700 text-xs font-bold px-3 py-1 rounded-full uppercase">
                  {PRIORITY_LABEL[preview?.priority ?? Priority.MEDIUM]}
                </span>
                <span className="text-2xl">{preview?.isFavorite ? '⭐' : '📁'}</span>
              </div>
              <h3 className="text-xl font-bold mt-4 line-clamp-1">{preview?.name || 'Nombre del proyecto'}</h3>
              <p className="text-slate-500 mt-2 text-sm line-clamp-3 min-h-[60px]">
                {preview?.description || 'La descripción aparecerá aquí...'}
              </p>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase">
                  {STATUS_LABEL[preview?.status ?? Status.PENDING]}
                </span>
                {!!preview?.tagIds.length && (
                  <span className="text-xs text-slate-400">{preview.tagIds.length} etiqueta(s)</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
