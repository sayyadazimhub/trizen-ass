import { useMemo, useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { CheckCircle, AlertCircle } from 'lucide-react';
import FileUpload from '../ui/FileUpload';
import DocumentCard from '../forms/DocumentCard';
import Button from '../ui/Button';
import { DOCUMENT_TYPES } from '../../constants';
import { documentService } from '../../services/auth.service';

const REQUIRED_DOCUMENTS = ['GOVERNMENT_ID', 'ADDRESS_PROOF'];

export default function DocumentsStep({ documents, onNext, onBack, onRefresh }) {
  const [uploading, setUploading] = useState(null);
  const [progress, setProgress] = useState(0);
  
  // Keep local track of documents to ensure instant UI updates even if onRefresh is slow
  const [localDocs, setLocalDocs] = useState(documents || []);

  useEffect(() => {
    setLocalDocs(documents || []);
  }, [documents]);

  const missingDocs = useMemo(
    () => REQUIRED_DOCUMENTS.filter((type) => !localDocs.some((d) => d.documentType === type)),
    [localDocs]
  );

  const getDoc = (type) => localDocs.find((d) => d.documentType === type);

  const handleUpload = (type) => async (file) => {
    setUploading(type);
    setProgress(0);
    const formData = new FormData();
    formData.append('documentType', type);
    formData.append('file', file);
    try {
      // Wait for upload
      await documentService.upload(formData, setProgress);
      toast.success('Document uploaded successfully!');
      
      // Force refresh from backend
      await onRefresh();
    } catch (err) {
      console.error('Upload Error:', err);
      toast.error(err.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(null);
      setProgress(0);
    }
  };

  const handleDelete = async (id) => {
    try {
      await documentService.delete(id);
      toast.success('Document removed');
      await onRefresh();
    } catch (err) {
      toast.error(err.message || 'Failed to remove document');
    }
  };

  const handleView = async (filename) => {
    try {
      const response = await documentService.getFile(filename);
      const blob = new Blob([response.data], { type: response.headers['content-type'] });
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank');
      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    } catch (err) {
      toast.error('Failed to load document');
    }
  };

  const renderDocumentSection = (typeConfig, isRequired) => {
    const existingDoc = getDoc(typeConfig.value);
    
    return (
      <div key={typeConfig.value} className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-slate-800 flex items-center gap-2">
              {typeConfig.label}
              {isRequired && <span className="text-xs font-bold text-red-500 bg-red-50 px-2 py-0.5 rounded-full">REQUIRED</span>}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {isRequired ? 'This document is mandatory.' : 'Optional document.'}
            </p>
          </div>
          {existingDoc && (
            <div className="flex items-center gap-1.5 text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full text-sm font-medium">
              <CheckCircle size={16} /> Uploaded
            </div>
          )}
        </div>

        <FileUpload
          accept="image/jpeg,image/png,image/webp,application/pdf"
          existingFile={existingDoc}
          onUpload={handleUpload(typeConfig.value)}
          onRemove={existingDoc ? () => handleDelete(existingDoc._id) : undefined}
          onView={existingDoc ? () => handleView(existingDoc.filePath) : undefined}
          loading={uploading === typeConfig.value}
          progress={uploading === typeConfig.value ? progress : undefined}
        />
      </div>
    );
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Verification Documents</h2>
        <p className="text-sm text-slate-500 mt-1">Please upload clear, legible copies of your documents.</p>
      </div>

      <div className="space-y-4">
        {/* Render Required Documents First */}
        {DOCUMENT_TYPES.filter(t => REQUIRED_DOCUMENTS.includes(t.value)).map(t => renderDocumentSection(t, true))}
        
        {/* Render Optional Documents Next */}
        {DOCUMENT_TYPES.filter(t => !REQUIRED_DOCUMENTS.includes(t.value) && t.value !== 'PROFILE_PHOTO').map(t => renderDocumentSection(t, false))}
      </div>

      {missingDocs.length > 0 && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-800">
          <AlertCircle className="shrink-0 mt-0.5 text-amber-600" size={20} />
          <div>
            <h4 className="font-semibold text-sm">Missing Required Documents</h4>
            <p className="text-sm mt-1">
              You must upload your <strong>{missingDocs.map((doc) => doc.replace(/_/g, ' ')).join(' and ')}</strong> before you can proceed to the final review.
            </p>
          </div>
        </div>
      )}

      {onNext && (
        <div className="flex justify-between items-center pt-4 border-t border-slate-100">
          {onBack && <Button variant="secondary" onClick={onBack}>Back</Button>}
          <Button 
            onClick={onNext} 
            disabled={missingDocs.length > 0}
            className={missingDocs.length > 0 ? 'opacity-50 cursor-not-allowed' : (!onBack ? "ml-auto" : "")}
          >
            Continue to Review
          </Button>
        </div>
      )}
    </div>
  );
}
