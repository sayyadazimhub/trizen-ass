import * as Icons from 'lucide-react';
import { cn } from '../../utils';

export default function CategorySelect({ categories, selected = [], onChange }) {
  const toggle = (id) => {
    if (selected.includes(id)) {
      onChange(selected.filter((s) => s !== id));
    } else {
      onChange([...selected, id]);
    }
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
      {categories.map((cat) => {
        const Icon = Icons[cat.icon] || Icons.Wrench;
        const isSelected = selected.includes(cat._id);
        return (
          <button
            key={cat._id}
            type="button"
            onClick={() => toggle(cat._id)}
            className={cn(
              'flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all text-center',
              isSelected
                ? 'border-brand-600 bg-brand-50 text-brand-700'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
            )}
          >
            <Icon className={cn('h-6 w-6', isSelected ? 'text-brand-600' : 'text-slate-400')} />
            <span className="text-sm font-medium">{cat.name}</span>
          </button>
        );
      })}
    </div>
  );
}
