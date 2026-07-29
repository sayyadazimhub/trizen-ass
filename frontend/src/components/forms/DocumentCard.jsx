import { FileText, Download, Eye, Trash2 } from 'lucide-react';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { formatDate, formatFileSize } from '../../utils';

export default function DocumentCard({ document, onDelete, showActions = true, adminView }) {
  const isImage = document.mimeType?.startsWith('image/');
  const token = localStorage.getItem('token');
  const urlWithToken = document.url ? (document.url.includes('?') ? `${document.url}&token=${token}` : `${document.url}?token=${token}`) : '';

  return (
    <div className="flex items-center gap-4 rounded-lg border border-slate-200 bg-white p-4">
      {isImage ? (
        <img src={urlWithToken} alt="" className="h-14 w-14 rounded-lg object-cover" />
      ) : (
        <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-slate-100">
          <FileText className="h-7 w-7 text-slate-400" />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-900 truncate">{document.fileName}</p>
        <p className="text-xs text-slate-500">
          {document.documentType?.replace(/_/g, ' ')} · {formatFileSize(document.fileSize)} · {formatDate(document.uploadedAt)}
        </p>
        {adminView && document.verificationStatus && (
          <Badge className="mt-1">{document.verificationStatus}</Badge>
        )}
      </div>
      {showActions && (
        <div className="flex gap-1">
          <a href={urlWithToken} target="_blank" rel="noopener noreferrer">
            <Button variant="ghost" size="sm"><Eye size={16} /></Button>
          </a>
          <a href={urlWithToken} download>
            <Button variant="ghost" size="sm"><Download size={16} /></Button>
          </a>
          {onDelete && (
            <Button variant="ghost" size="sm" onClick={() => onDelete(document._id)}>
              <Trash2 size={16} className="text-red-500" />
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
