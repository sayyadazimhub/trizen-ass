import { cn } from '../../utils';
import { STATUS_COLORS, STATUS_LABELS } from '../../constants';

export default function Badge({ status, children, className }) {
  if (status) {
    return (
      <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', STATUS_COLORS[status], className)}>
        {STATUS_LABELS[status] || status}
      </span>
    );
  }
  return (
    <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-slate-100 text-slate-700', className)}>
      {children}
    </span>
  );
}
