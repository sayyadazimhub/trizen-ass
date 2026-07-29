import { Check } from 'lucide-react';
import { cn } from '../../utils';

export default function Stepper({ steps, currentStep }) {
  return (
    <div className="w-full">
      <div className="hidden md:flex items-center justify-between">
        {steps.map((step, index) => {
          const isCompleted = currentStep > step.id;
          const isCurrent = currentStep === step.id;
          return (
            <div key={step.id} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    'flex h-9 w-9 items-center justify-center rounded-full border-2 text-sm font-semibold transition-colors',
                    isCompleted && 'border-brand-600 bg-brand-600 text-white',
                    isCurrent && 'border-brand-600 bg-white text-brand-600',
                    !isCompleted && !isCurrent && 'border-slate-200 bg-white text-slate-400'
                  )}
                >
                  {isCompleted ? <Check size={16} /> : step.id}
                </div>
                <div className="mt-2 text-center">
                  <p className={cn('text-xs font-medium', isCurrent ? 'text-brand-600' : 'text-slate-600')}>{step.title}</p>
                  <p className="text-[10px] text-slate-400 hidden lg:block">{step.description}</p>
                </div>
              </div>
              {index < steps.length - 1 && (
                <div className={cn('flex-1 h-0.5 mx-2 mt-[-24px]', isCompleted ? 'bg-brand-600' : 'bg-slate-200')} />
              )}
            </div>
          );
        })}
      </div>
      <div className="md:hidden">
        <p className="text-sm font-medium text-slate-900">
          Step {currentStep} of {steps.length}: {steps.find((s) => s.id === currentStep)?.title}
        </p>
        <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-brand-600 transition-all"
            style={{ width: `${(currentStep / steps.length) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
