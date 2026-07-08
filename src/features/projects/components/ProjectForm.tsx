import { useEffect, useState } from 'react';
import { getTags } from '../../../api/tags';
import Button from '../../../components/ui/Button';
import TagPicker from '../../../components/ui/TagPicker';
import { PRIORITY_LABEL, STATUS_LABEL } from '../../../lib/labels';
import { Priority, Status, type CreateProjectPayload, type Tag } from '../../../types';

export const PROJECT_COLOR_SWATCHES = ['#4f46e5', '#ef4444', '#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#6b7280', '#ec4899'];

export interface ProjectFormValues {
  name: string;
  description: string;
  color: string;
  status: Status;
  priority: Priority;
  isFavorite: boolean;
  startDate: string;
  endDate: string;
  assignedTime: string;
  tagIds: string[];
}

export const DEFAULT_PROJECT_FORM_VALUES: ProjectFormValues = {
  name: '',
  description: '',
  color: PROJECT_COLOR_SWATCHES[0],
  status: Status.PENDING,
  priority: Priority.MEDIUM,
  isFavorite: false,
  startDate: '',
  endDate: '',
  assignedTime: '',
  tagIds: [],
};

interface ProjectFormProps {
  initialValues?: Partial<ProjectFormValues>;
  submitLabel: string;
  submittingLabel: string;
  onCancel: () => void;
  onSubmit: (payload: CreateProjectPayload) => Promise<void>;
  onValuesChange?: (values: ProjectFormValues) => void;
}

export default function ProjectForm({
  initialValues,
  submitLabel,
  submittingLabel,
  onCancel,
  onSubmit,
  onValuesChange,
}: ProjectFormProps) {
  const [values, setValues] = useState<ProjectFormValues>({ ...DEFAULT_PROJECT_FORM_VALUES, ...initialValues });
  const [tags, setTags] = useState<Tag[]>([]);
  const [tagsLoading, setTagsLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getTags()
      .then(setTags)
      .catch((err) => console.error('No se pudieron cargar las etiquetas:', err))
      .finally(() => setTagsLoading(false));
  }, []);

  useEffect(() => {
    onValuesChange?.(values);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values]);

  const update = <K extends keyof ProjectFormValues>(key: K, value: ProjectFormValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const toggleTag = (id: string) => {
    update('tagIds', values.tagIds.includes(id) ? values.tagIds.filter((t) => t !== id) : [...values.tagIds, id]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!values.name.trim()) return setError('El nombre del proyecto es obligatorio.');

    setError('');
    setSubmitting(true);
    try {
      await onSubmit({
        name: values.name.trim(),
        description: values.description.trim() || undefined,
        color: values.color,
        status: values.status,
        priority: values.priority,
        isFavorite: values.isFavorite,
        startDate: values.startDate || undefined,
        endDate: values.endDate || undefined,
        assignedTime: values.assignedTime ? Number(values.assignedTime) : undefined,
        tagIds: values.tagIds.length ? values.tagIds : undefined,
      });
    } catch (err: any) {
      setError(err.response?.data?.message || 'No se pudo guardar el proyecto. Revisa los datos e intenta de nuevo.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-lg">{error}</div>}

      <div>
        <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Nombre del proyecto *</label>
        <input
          type="text"
          value={values.name}
          onChange={(e) => update('name', e.target.value)}
          placeholder="Ej: Portal de Clientes"
          className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          required
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Descripción</label>
        <textarea
          value={values.description}
          onChange={(e) => update('description', e.target.value)}
          placeholder="Notas, alcance u objetivos del proyecto..."
          rows={3}
          className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Color identificativo</label>
        <div className="flex flex-wrap items-center gap-2">
          {PROJECT_COLOR_SWATCHES.map((swatch) => (
            <button
              key={swatch}
              type="button"
              onClick={() => update('color', swatch)}
              className={`h-8 w-8 rounded-full border-2 transition-transform ${
                values.color === swatch ? 'border-slate-900 scale-110' : 'border-transparent hover:scale-105'
              }`}
              style={{ backgroundColor: swatch }}
              title={swatch}
              aria-label={`Elegir color ${swatch}`}
            />
          ))}
          <input
            type="color"
            value={values.color}
            onChange={(e) => update('color', e.target.value)}
            className="h-8 w-8 rounded-full border border-slate-300 cursor-pointer bg-transparent"
            title="Color personalizado"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Estado</label>
          <div className="flex rounded-lg border border-slate-300 overflow-hidden">
            {Object.values(Status).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => update('status', s)}
                className={`flex-1 px-2 py-2 text-xs font-semibold transition-colors ${
                  values.status === s ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {STATUS_LABEL[s]}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Prioridad</label>
          <select
            value={values.priority}
            onChange={(e) => update('priority', Number(e.target.value) as Priority)}
            className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {Object.values(Priority)
              .filter((p): p is Priority => typeof p === 'number')
              .map((p) => (
                <option key={p} value={p}>
                  {PRIORITY_LABEL[p]}
                </option>
              ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Fecha de inicio</label>
          <input
            type="date"
            value={values.startDate}
            onChange={(e) => update('startDate', e.target.value)}
            className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Fecha límite</label>
          <input
            type="date"
            value={values.endDate}
            onChange={(e) => update('endDate', e.target.value)}
            min={values.startDate || undefined}
            className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">Tiempo asignado (min)</label>
          <input
            type="number"
            min={0}
            value={values.assignedTime}
            onChange={(e) => update('assignedTime', e.target.value)}
            placeholder="Ej: 1200"
            className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Etiquetas</label>
        <TagPicker tags={tags} selectedIds={values.tagIds} onToggle={toggleTag} loading={tagsLoading} />
      </div>

      <label className="flex items-center gap-2.5 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={values.isFavorite}
          onChange={(e) => update('isFavorite', e.target.checked)}
          className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
        />
        <span className="text-sm text-slate-700">⭐ Marcar como proyecto favorito</span>
      </label>

      <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? submittingLabel : submitLabel}
        </Button>
      </div>
    </form>
  );
}
