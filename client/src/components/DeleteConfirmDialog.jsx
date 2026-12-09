import { useEffect } from 'react';
import { ShieldAlert, Trash2, X } from 'lucide-react';

export default function DeleteConfirmDialog({ product, error, isLoading, onClose, onConfirm }) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !isLoading) onClose();
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLoading, onClose]);

  return (
    <div
      className="delete-dialog-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isLoading) onClose();
      }}
    >
      <section
        className="delete-dialog-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
        aria-busy={isLoading}
      >
        <div className="mb-5 flex items-center justify-between">
          <span className="delete-dialog-icon"><ShieldAlert size={22} /></span>
          <button
            type="button"
            className="delete-dialog-close"
            onClick={onClose}
            disabled={isLoading}
            aria-label="Close delete confirmation"
          >
            <X size={19} />
          </button>
        </div>

        <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[#b54b37]">Listing management</p>
        <h2 id="delete-dialog-title" className="font-serif text-3xl font-semibold text-ink">Delete this listing?</h2>
        <p id="delete-dialog-description" className="mt-3 text-sm leading-6 text-slate-600">
          <strong className="font-semibold text-ink">“{product.title}”</strong> will be removed from the marketplace. This can’t be undone.
        </p>

        {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>}

        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button className="button-secondary" type="button" onClick={onClose} disabled={isLoading}>Keep listing</button>
          <button className="delete-dialog-confirm" type="button" onClick={onConfirm} disabled={isLoading}>
            <Trash2 size={16} /> {isLoading ? 'Deleting…' : 'Delete listing'}
          </button>
        </div>
      </section>
    </div>
  );
}
