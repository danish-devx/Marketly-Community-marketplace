import { ArrowUpRight, Heart, Pencil, Trash2 } from 'lucide-react';

export default function ProductCard({ product, isOwner, onEdit, onDelete, isDeleting }) {
  return (
    <article className="group overflow-hidden rounded-[1.4rem] border border-[#eee7df] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-card">
      <div className="relative aspect-[1.12/1] overflow-hidden bg-mint">
        {product.image_url ? (
          <img className="h-full w-full object-cover transition duration-700 group-hover:scale-105" src={product.image_url} alt={product.title} loading="lazy" />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-mint to-[#eed7ca] text-sm font-medium text-forest">A little something special</div>
        )}
        <span className="absolute left-4 top-4 rounded-full bg-[#fffdf9]/95 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-ink shadow-sm backdrop-blur">{product.category}</span>
        {product.isSample && <span className="absolute bottom-4 left-4 rounded-full bg-ink/75 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur">Preview pick</span>}
        {isOwner && (
          <div className="absolute right-3 top-3 flex gap-2">
            <button type="button" className="rounded-full bg-white/95 p-2.5 text-ink shadow-sm transition hover:text-forest" onClick={onEdit} aria-label={`Edit ${product.title}`}>
              <Pencil size={15} />
            </button>
            <button type="button" className="rounded-full bg-white/95 p-2.5 text-ink shadow-sm transition hover:text-red-600" onClick={onDelete} disabled={isDeleting} aria-label={`Delete ${product.title}`}>
              <Trash2 size={15} />
            </button>
          </div>
        )}
        {!isOwner && !product.isSample && (
          <span className="absolute right-4 top-4 rounded-full bg-white/90 p-2.5 text-forest shadow-sm" aria-label="Community favorite">
            <Heart size={16} />
          </span>
        )}
      </div>
      <div className="p-5 sm:p-5">
        <div className="mb-2 flex items-start justify-between gap-3">
          <h3 className="font-serif text-[1.3rem] font-semibold leading-tight text-ink">{product.title}</h3>
          <p className="shrink-0 rounded-lg bg-[#fbf4ee] px-2.5 py-1 font-bold text-forest">${Number(product.price).toFixed(2)}</p>
        </div>
        <p className="line-clamp-2 min-h-10 text-sm leading-6 text-slate-600">{product.description}</p>
        <div className="mt-4 flex items-center justify-between border-t border-[#f0ebe6] pt-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f7e9e1] text-xs font-bold uppercase text-forest">
              {(product.seller_name || (isOwner ? 'You' : 'M')).slice(0, 1)}
            </span>
            <span className="truncate text-xs font-medium text-slate-600">{product.seller_name || (isOwner ? 'Your listing' : 'Community maker')}</span>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-ink">Discover <ArrowUpRight size={14} /></span>
        </div>
      </div>
    </article>
  );
}
