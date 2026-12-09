import { useEffect, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { useCreateProductMutation, useUpdateProductMutation, useUploadImageMutation } from '../services/api.js';

const emptyProduct = { title: '', description: '', category: '', price: '' };

export default function ProductForm({ product, onClose }) {
  const [form, setForm] = useState(emptyProduct);
  const [image, setImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [error, setError] = useState('');
  const [createProduct, createState] = useCreateProductMutation();
  const [updateProduct, updateState] = useUpdateProductMutation();
  const [uploadImage, uploadState] = useUploadImageMutation();
  const isEditing = Boolean(product);
  const isSaving = createState.isLoading || updateState.isLoading || uploadState.isLoading;
  const existingImageUrl = product?.image_url || '';

  useEffect(() => {
    if (!product) return;
    setForm({
      title: product.title,
      description: product.description,
      category: product.category,
      price: String(product.price),
    });
  }, [product]);

  useEffect(() => {
    if (!image) {
      setPreviewUrl('');
      return undefined;
    }

    const objectUrl = URL.createObjectURL(image);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [image]);

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    try {
      let imagePath = product?.image_path || null;
      if (image) {
        const uploaded = await uploadImage(image).unwrap();
        imagePath = uploaded.image_path;
      }

      const payload = {
        ...form,
        price: Number(form.price),
        image_path: imagePath,
      };

      if (isEditing) {
        await updateProduct({ id: product.id, ...payload }).unwrap();
      } else {
        await createProduct(payload).unwrap();
      }
      onClose();
    } catch (requestError) {
      setError(requestError?.data?.message || requestError?.message || 'Could not save your product. Please try again.');
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center overflow-y-auto bg-ink/50 p-4 backdrop-blur-sm" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !isSaving) onClose();
    }}>
      <section className="my-auto w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl sm:p-9" role="dialog" aria-modal="true" aria-labelledby="product-form-title">
        <div className="mb-7 flex items-start justify-between">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-forest">Your marketplace</p>
            <h2 id="product-form-title" className="font-serif text-3xl font-semibold text-ink">{isEditing ? 'Edit your listing' : 'Create a listing'}</h2>
          </div>
          <button type="button" className="rounded-full p-2 text-slate-500 hover:bg-slate-100" onClick={onClose} disabled={isSaving} aria-label="Close product form"><X size={20} /></button>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit}>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="form-label sm:col-span-2">
              Product name
              <input className="form-input" name="title" maxLength="100" required value={form.title} onChange={updateField} placeholder="e.g. Handmade ceramic mug" />
            </label>
            <label className="form-label">
              Category
              <input className="form-input" name="category" maxLength="50" required value={form.category} onChange={updateField} placeholder="Home, fashion, art…" />
            </label>
            <label className="form-label">
              Price (USD)
              <div className="relative">
                <span className="absolute left-4 top-3 text-slate-500">$</span>
                <input className="form-input pl-8" name="price" type="number" min="0.01" max="999999" step="0.01" required value={form.price} onChange={updateField} placeholder="0.00" />
              </div>
            </label>
          </div>

          <label className="form-label">
            Description
            <textarea className="form-input min-h-28 resize-y" name="description" maxLength="2000" required value={form.description} onChange={updateField} placeholder="What makes this item special?" />
          </label>

          <label className="form-label">
            Product photo <span className="font-normal text-slate-500">(JPG, PNG, WEBP or GIF · up to 5 MB)</span>
            <span className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-slate-300 p-4 transition hover:border-forest hover:bg-mint/50">
              <ImagePlus className="shrink-0 text-forest" size={22} />
              <span className="text-sm text-slate-600">{image?.name || (isEditing && existingImageUrl ? 'Choose a new photo or keep the current one' : 'Choose a photo from your device')}</span>
              <input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(event) => setImage(event.target.files?.[0] || null)} />
            </span>
          </label>
          {(previewUrl || existingImageUrl) && (
            <img className="h-36 w-36 rounded-2xl object-cover" src={previewUrl || existingImageUrl} alt="Product preview" />
          )}

          {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <button type="button" className="button-secondary" onClick={onClose} disabled={isSaving}>Cancel</button>
            <button className="button-primary" type="submit" disabled={isSaving}>{isSaving ? 'Saving…' : isEditing ? 'Save changes' : 'Publish listing'}</button>
          </div>
        </form>
      </section>
    </div>
  );
}
