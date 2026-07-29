import { cn } from '../../utils';
import { getInitials } from '../../utils';

export default function Avatar({ src, name, size = 'md', className }) {
  const sizes = { sm: 'h-8 w-8 text-xs', md: 'h-10 w-10 text-sm', lg: 'h-14 w-14 text-base', xl: 'h-20 w-20 text-xl' };
  if (src) {
    const srcWithToken = src.includes('?') ? `${src}&token=${localStorage.getItem('token')}` : `${src}?token=${localStorage.getItem('token')}`;
    return <img src={srcWithToken} alt={name} className={cn('rounded-full object-cover', sizes[size], className)} />;
  }
  return (
    <div className={cn('rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-semibold', sizes[size], className)}>
      {getInitials(name)}
    </div>
  );
}
