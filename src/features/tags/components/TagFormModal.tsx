import { useEffect, useState } from 'react';
import { createTag, updateTag } from '../../../api/tags';
import Button from '../../../components/ui/Button';
import Modal from '../../../components/ui/Modal';
import type { Tag } from '../../../types';

interface TagFormModalProps {
  open: boolean;
  tag?: Tag | null;
  onClose: () => void;
  onSaved: () => void;
}

const DEFAULT_COLOR = '#6366f1';

export default function TagFormModal({ open, tag, onClose, onSaved }: TagFormModalProps) {
  const isEditing = !!tag;

  const [name, setName] = useState('');
  const [color, setColor] = useState(DEFAULT_COLOR);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setName(tag?.name ?? '');
    setColor(tag?.color ?? DEFAULT_COLOR);
    setError('');
  }, [open, tag]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError('El nombre de la etiqueta es obligatorio.');
    if (!color.trim()) return setError('El color es obligatorio.');

    setError('');
    setSubmitting(true);
    try {
      const payload = { name: name.trim(), color: color.trim() };

      if (isEditing && tag) {
        await updateTag(tag.id, payload);
      } else {
        await createTag(payload);
      }

      onSaved();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'No se pudo guardar la etiqueta. Revisa el formato de envío.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={isEditing ? '✏️ Editar Etiqueta' : '✨ Nueva Etiqueta'} maxWidthClassName="max-w-sm">
      <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
        {error && <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-lg">{error}</div>}

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Nombre *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej: Urgente"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Color *</label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="h-10 w-14 rounded-lg border border-slate-300 cursor-pointer shrink-0"
            />
            <input
              type="text"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              placeholder="#6366f1"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2 border-t border-slate-100 mt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Guardando...' : isEditing ? 'Guardar Cambios' : 'Crear Etiqueta'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
