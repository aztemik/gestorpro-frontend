import type { Tag } from '../../types';

interface TagPickerProps {
  tags: Tag[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  loading?: boolean;
  emptyLabel?: string;
}

export default function TagPicker({
  tags,
  selectedIds,
  onToggle,
  loading = false,
  emptyLabel = 'No hay etiquetas disponibles todavía.',
}: TagPickerProps) {
  if (loading) return <p className="text-xs text-slate-400 italic">Cargando etiquetas...</p>;
  if (tags.length === 0) return <p className="text-xs text-slate-400 italic">{emptyLabel}</p>;

  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((tag) => {
        const selected = selectedIds.includes(tag.id);
        return (
          <button
            key={tag.id}
            type="button"
            onClick={() => onToggle(tag.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
              selected ? 'text-white border-transparent' : 'text-slate-600 border-slate-300 hover:bg-slate-50'
            }`}
            style={selected ? { backgroundColor: tag.color } : undefined}
          >
            {tag.name}
          </button>
        );
      })}
    </div>
  );
}
