import { useEffect, useRef, useState } from 'react';
import { Upload, X, FileText, Image } from 'lucide-react';
import Button from './Button';
import ProgressBar from './ProgressBar';
import { formatFileSize } from '../../utils';
import { cn } from '../../utils';

export default function FileUpload({
  label,
  accept = 'image/jpeg,image/png,image/webp,application/pdf',
  onUpload,
  onRemove,
  existingFile,
  loading,
  progress,
  onView,
}) {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFile = async (file) => {
    if (!file) return;
    if (file.type.startsWith('image/')) {
      setPreview(URL.createObjectURL(file));
    } else {
      setPreview(null);
    }
    await onUpload(file);
  };

  useEffect(() => {
    if (existingFile) {
      setPreview(null);
    }
  }, [existingFile]);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const isImage = existingFile?.mimeType?.startsWith('image/') || preview;

  return (
    <div className="space-y-2">
      {label && <p className="text-sm font-medium text-slate-700">{label}</p>}
      {(existingFile || preview) ? (
        <div className="flex items-center gap-4 rounded-lg border border-slate-200 p-4">
          {preview ? (
            <img src={preview} alt="" className="h-16 w-16 rounded-lg object-cover" />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-slate-100">
              {existingFile?.mimeType?.startsWith('image/') ? (
                <Image className="h-8 w-8 text-slate-400" />
              ) : (
                <FileText className="h-8 w-8 text-slate-400" />
              )}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-900 truncate">
              {existingFile?.fileName || 'Uploaded file'}
            </p>
            {existingFile?.fileSize && (
              <p className="text-xs text-slate-500">{formatFileSize(existingFile.fileSize)}</p>
            )}
          </div>
          <div className="flex gap-2">
            {onView && (
              <Button variant="secondary" size="sm" onClick={onView} disabled={loading}>
                View
              </Button>
            )}
            <Button variant="secondary" size="sm" onClick={() => inputRef.current?.click()} disabled={loading}>
              Replace
            </Button>
            {onRemove && (
              <Button variant="ghost" size="sm" onClick={onRemove} disabled={loading}>
                <X size={16} />
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={cn(
            'flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 cursor-pointer transition-colors',
            dragOver ? 'border-brand-500 bg-brand-50' : 'border-slate-200 hover:border-brand-300 hover:bg-slate-50'
          )}
        >
          <Upload className="h-8 w-8 text-slate-400 mb-2" />
          <p className="text-sm font-medium text-slate-700">Click or drag to upload</p>
          <p className="text-xs text-slate-500 mt-1">JPEG, PNG, WebP or PDF (max 5MB)</p>
        </div>
      )}
      {loading && progress !== undefined && <ProgressBar value={progress} />}
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => handleFile(e.target.files[0])}
      />
    </div>
  );
}
