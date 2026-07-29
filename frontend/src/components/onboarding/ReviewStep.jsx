import { CheckCircle, Edit2 } from 'lucide-react';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import { DOCUMENT_TYPES } from '../../constants';
import { formatDate } from '../../utils';

function Section({ title, onEdit, children }) {
  return (
    <div className="border border-slate-100 rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-medium text-slate-900">{title}</h3>
        <button type="button" onClick={onEdit} className="text-brand-600 text-sm flex items-center gap-1 hover:underline">
          <Edit2 size={14} /> Edit
        </button>
      </div>
      {children}
    </div>
  );
}

export default function ReviewStep({ profile, documents, application, onEdit, onSubmit, submitting }) {
  const user = profile?.userId;
  const requiredDocs = ['GOVERNMENT_ID', 'ADDRESS_PROOF'];
  const missingDocs = requiredDocs.filter((t) => !documents.some((d) => d.documentType === t));
  const canSubmit = missingDocs.length === 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">Review & Submit</h2>
        {application && <Badge status={application.status} />}
      </div>

      <Section title="Personal Information" onEdit={() => onEdit(1)}>
        <dl className="grid sm:grid-cols-2 gap-2 text-sm">
          <div><dt className="text-slate-500">Name</dt><dd className="font-medium">{user?.name}</dd></div>
          <div><dt className="text-slate-500">Email</dt><dd className="font-medium">{user?.email}</dd></div>
          <div><dt className="text-slate-500">Gender</dt><dd className="font-medium">{profile?.gender || '—'}</dd></div>
          <div><dt className="text-slate-500">Date of Birth</dt><dd className="font-medium">{formatDate(profile?.dateOfBirth)}</dd></div>
        </dl>
      </Section>

      <Section title="Services" onEdit={() => onEdit(2)}>
        <div className="flex flex-wrap gap-2">
          {profile?.serviceCategories?.map((c) => (
            <span key={c._id} className="rounded-full bg-brand-50 px-3 py-1 text-sm text-brand-700">{c.name}</span>
          )) || <span className="text-slate-500 text-sm">None selected</span>}
        </div>
      </Section>

      <Section title="Skills & Experience" onEdit={() => onEdit(3)}>
        <p className="text-sm text-slate-600">{profile?.professionalDescription || '—'}</p>
        <p className="text-xs text-slate-500 mt-2">{profile?.yearsOfExperience} years experience</p>
        <div className="flex flex-wrap gap-1 mt-2">
          {profile?.skills?.map((s) => (
            <span key={s} className="text-xs bg-slate-100 px-2 py-0.5 rounded">{s}</span>
          ))}
        </div>
      </Section>

      <Section title="Location" onEdit={() => onEdit(4)}>
        <p className="text-sm text-slate-600">
          {profile?.serviceLocation?.address}, {profile?.serviceLocation?.city}, {profile?.serviceLocation?.state} — {profile?.serviceLocation?.pincode}
        </p>
        <p className="text-xs text-slate-500">Service radius: {profile?.serviceLocation?.serviceRadius} km</p>
      </Section>

      <Section title="Documents" onEdit={() => onEdit(5)}>
        {documents.length ? (
          <ul className="space-y-1 text-sm">
            {DOCUMENT_TYPES.filter(({ value }) => value !== 'PROFILE_PHOTO' && documents.some((d) => d.documentType === value)).map(({ value, label }) => (
              <li key={value} className="flex items-center gap-2 text-slate-700">
                <CheckCircle size={14} className="text-emerald-500" /> {label}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-500">No documents uploaded</p>
        )}
        {missingDocs.length > 0 && (
          <p className="text-xs text-amber-600 mt-2">Missing: {missingDocs.join(', ').replace(/_/g, ' ')}</p>
        )}
      </Section>

      {missingDocs.length > 0 && (
        <p className="text-sm text-amber-600">Upload Government ID and Address Proof before submitting.</p>
      )}
      <div className="flex justify-end pt-4">
        {application?.status === 'APPROVED' ? (
          <Button onClick={() => window.location.href = '/provider/dashboard'} size="lg">Return to Dashboard</Button>
        ) : (
          <Button onClick={onSubmit} loading={submitting} size="lg" disabled={!canSubmit}>Submit Application</Button>
        )}
      </div>
    </div>
  );
}
