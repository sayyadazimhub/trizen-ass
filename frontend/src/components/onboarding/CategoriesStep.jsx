import { useEffect, useState } from 'react';
import CategorySelect from '../forms/CategorySelect';
import Button from '../ui/Button';

export default function CategoriesStep({ profile, categories, onNext, onBack, saving, buttonText = "Save & Continue" }) {
  const [selected, setSelected] = useState(profile?.serviceCategories?.map((c) => c._id) || []);

  useEffect(() => {
    setSelected(profile?.serviceCategories?.map((c) => c._id) || []);
  }, [profile]);

  const handleNext = () => {
    if (!selected.length) return;
    onNext({ serviceCategories: selected });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold text-slate-900">Service Categories</h2>
      <p className="text-sm text-slate-500">Select all services you provide</p>
      <CategorySelect categories={categories} selected={selected} onChange={setSelected} />
      {!selected.length && <p className="text-xs text-red-600">Select at least one category</p>}
      <div className="flex justify-between">
        {onBack && <Button variant="secondary" onClick={onBack}>Previous</Button>}
        <Button onClick={handleNext} loading={saving} disabled={!selected.length} className={!onBack ? "w-full sm:w-auto ml-auto" : ""}>{buttonText}</Button>
      </div>
    </div>
  );
}
