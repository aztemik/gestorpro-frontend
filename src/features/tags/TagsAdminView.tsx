import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { deleteTag, getTags } from '../../api/tags';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import type { Tag } from '../../types';
import TagFormModal from './components/TagFormModal';

export default function TagsAdminView() {
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingTag, setEditingTag] = useState<Tag | null>(null);

  const [tagToDelete, setTagToDelete] = useState<Tag | null>(null);
  const [deleting, setDeleting] = useState(false);

  const cargarTags = async () => {
    try {
      setLoading(true);
      const data = await getTags();
      setTags(data);
      setError('');
    } catch (err) {
      console.error(err);
      setError('No se pudieron cargar las etiquetas.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarTags();
  }, []);

  const abrirCrear = () => {
    setEditingTag(null);
    setFormOpen(true);
  };

  const abrirEditar = (tag: Tag) => {
    setEditingTag(tag);
    setFormOpen(true);
  };

  const confirmarBorrado = async () => {
    if (!tagToDelete) return;
    setDeleting(true);
    try {
      await deleteTag(tagToDelete.id);
      setTagToDelete(null);
      await cargarTags();
    } catch (err) {
      console.error(err);
      setError('No se pudo eliminar la etiqueta.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="bg-gradient-to-r from-indigo-700 via-violet-700 to-blue-700">
        <div className="max-w-4xl mx-auto px-6 py-12">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div>
              <p className="text-indigo-200 text-sm mb-1">
                <Link to="/" className="hover:text-white transition-colors">← Volver al panel</Link>
              </p>
              <h1 className="text-4xl font-black text-white">Etiquetas</h1>
              <p className="text-indigo-100 mt-2">Administra las etiquetas globales para proyectos y tareas.</p>
            </div>

            <button
              onClick={abrirCrear}
              className="mt-6 md:mt-0 bg-white text-indigo-700 font-bold px-6 py-3 rounded-xl shadow-lg hover:bg-slate-100 transition"
            >
              ✨ Nueva Etiqueta
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8">
        {error && (
          <div className="bg-red-100 border border-red-300 text-red-700 rounded-xl p-4 mb-8">{error}</div>
        )}

        {loading ? (
          <p className="text-slate-500 animate-pulse">Cargando etiquetas...</p>
        ) : tags.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-md p-10 text-center text-slate-500">
            Todavía no hay etiquetas creadas.
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-md divide-y divide-slate-100 overflow-hidden">
            {tags.map((tag) => (
              <div key={tag.id} className="flex items-center justify-between px-6 py-4">
                <div className="flex items-center gap-3">
                  <span
                    className="h-4 w-4 rounded-full shrink-0 border border-black/10"
                    style={{ backgroundColor: tag.color }}
                  />
                  <span className="font-semibold text-slate-800">{tag.name}</span>
                  <span className="text-xs text-slate-400 uppercase">{tag.color}</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => abrirEditar(tag)}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 px-3 py-1.5 rounded-lg hover:bg-indigo-50 transition-colors"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => setTagToDelete(tag)}
                    className="text-xs font-semibold text-rose-600 hover:text-rose-800 px-3 py-1.5 rounded-lg hover:bg-rose-50 transition-colors"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <TagFormModal
        open={formOpen}
        tag={editingTag}
        onClose={() => setFormOpen(false)}
        onSaved={cargarTags}
      />

      <ConfirmDialog
        open={!!tagToDelete}
        title="Eliminar etiqueta"
        message={`¿Seguro que querés eliminar la etiqueta "${tagToDelete?.name}"? Se quitará de todos los proyectos y tareas que la usen.`}
        confirmLabel="Eliminar"
        confirmingLabel="Eliminando..."
        confirming={deleting}
        onConfirm={confirmarBorrado}
        onCancel={() => setTagToDelete(null)}
      />
    </div>
  );
}
