import { useEffect, useState } from 'react';
import { getTags } from '../../../api/tags';
import { createTask, updateTask } from '../../../api/tasks';
import Button from '../../../components/ui/Button';
import Modal from '../../../components/ui/Modal';
import TagPicker from '../../../components/ui/TagPicker';
import { PRIORITY_LABEL, STATUS_LABEL } from '../../../lib/labels';
import { Priority, Status, type Tag, type Task } from '../../../types';

interface TaskFormModalProps {
  open: boolean;
  projectId: string;
  task?: Task | null;
  onClose: () => void;
  onSaved: () => void;
}

export default function TaskFormModal({ open, projectId, task, onClose, onSaved }: TaskFormModalProps) {
  const isEditing = !!task;

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<Status>(Status.PENDING);
  const [priority, setPriority] = useState<Priority>(Priority.MEDIUM);
  const [tagIds, setTagIds] = useState<string[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [tagsLoading, setTagsLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Reinicia el formulario cada vez que se abre, con los datos de la tarea si se está editando
  useEffect(() => {
    if (!open) return;
    setName(task?.name ?? '');
    setDescription(task?.description ?? '');
    setStatus(task?.status ?? Status.PENDING);
    setPriority(task?.priority ?? Priority.MEDIUM);
    setTagIds(task?.tags?.map((t) => t.id) ?? []);
    setError('');
  }, [open, task]);

  useEffect(() => {
    if (!open) return;
    getTags()
      .then(setTags)
      .catch((err) => console.error('No se pudieron cargar las etiquetas:', err))
      .finally(() => setTagsLoading(false));
  }, [open]);

  const toggleTag = (id: string) => {
    setTagIds((prev) => (prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError('El nombre de la tarea es obligatorio.');

    setError('');
    setSubmitting(true);
    try {
      const payload = { name: name.trim(), description: description.trim(), status, priority, tagIds };

      if (isEditing && task) {
        await updateTask(task.id, payload);
      } else {
        await createTask({ ...payload, projectId });
      }

      onSaved();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'No se pudo guardar la tarea. Revisa el formato de envío.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={isEditing ? '✏️ Editar Tarea' : '✨ Añadir Nueva Tarea'}>
      <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
        {error && <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-lg">{error}</div>}

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Nombre de la Tarea *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej: Diseñar Base de Datos"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Descripción</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Explica brevemente los entregables..."
            rows={3}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Estado</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as Status)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {Object.values(Status).map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABEL[s]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Prioridad</label>
            <select
              value={priority}
              onChange={(e) => setPriority(Number(e.target.value) as Priority)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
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

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Etiquetas</label>
          <TagPicker tags={tags} selectedIds={tagIds} onToggle={toggleTag} loading={tagsLoading} />
        </div>

        <div className="flex justify-end gap-3 pt-2 border-t border-slate-100 mt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Guardando...' : isEditing ? 'Guardar Cambios' : 'Guardar Tarea'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
