import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import multer from 'multer';
import { createPublicSupabaseClient, getAuthenticatedSupabaseClient } from './supabase.js';

const router = Router();
const imageBucket = 'product-images';
const allowedImageTypes = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
  ['image/gif', '.gif'],
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, callback) => {
    if (!allowedImageTypes.has(file.mimetype)) {
      const error = new Error('Choose a JPG, PNG, WEBP, or GIF image.');
      error.code = 'INVALID_IMAGE_TYPE';
      callback(error);
      return;
    }

    callback(null, true);
  },
});

function getPublicImageUrl(supabase, imagePath) {
  if (!imagePath) return null;
  return supabase.storage.from(imageBucket).getPublicUrl(imagePath).data.publicUrl;
}

function presentProduct(supabase, product) {
  return { ...product, image_url: getPublicImageUrl(supabase, product.image_path) };
}

function validProductInput(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Product details must be sent as a JSON object.' };
  }

  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const category = typeof body.category === 'string' ? body.category.trim() : '';
  const price = Number(body.price);
  const imagePath = body.image_path || null;

  if (!title || title.length > 100) {
    return { error: 'Product name is required and must be 100 characters or fewer.' };
  }
  if (!description || description.length > 2000) {
    return { error: 'Description is required and must be 2,000 characters or fewer.' };
  }
  if (!category || category.length > 50) {
    return { error: 'Category is required and must be 50 characters or fewer.' };
  }
  if (!Number.isFinite(price) || price <= 0 || price > 999999) {
    return { error: 'Enter a price greater than 0 and no more than 999,999.' };
  }
  if (imagePath !== null && typeof imagePath !== 'string') {
    return { error: 'The image path is invalid.' };
  }

  return { product: { title, description, category, price, image_path: imagePath } };
}

router.get('/products', async (req, res, next) => {
  try {
    const supabase = createPublicSupabaseClient();
    const { data, error } = await supabase
      .from('products_marketly')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json(data.map((product) => presentProduct(supabase, product)));
  } catch (error) {
    next(error);
  }
});

router.post('/images', upload.single('image'), async (req, res, next) => {
  try {
    const auth = await getAuthenticatedSupabaseClient(req);
    if (auth.error) return res.status(auth.error.status).json({ message: auth.error.message });
    if (!req.file) return res.status(400).json({ message: 'Choose an image to upload.' });

    const extension = allowedImageTypes.get(req.file.mimetype);
    const imagePath = `${auth.user.id}/${randomUUID()}${extension}`;
    const { error } = await auth.supabase.storage
      .from(imageBucket)
      .upload(imagePath, req.file.buffer, {
        contentType: req.file.mimetype,
        cacheControl: '3600',
        upsert: false,
      });

    if (error) throw error;
    res.status(201).json({
      image_path: imagePath,
      image_url: getPublicImageUrl(auth.supabase, imagePath),
    });
  } catch (error) {
    next(error);
  }
});

router.post('/products', async (req, res, next) => {
  try {
    const auth = await getAuthenticatedSupabaseClient(req);
    if (auth.error) return res.status(auth.error.status).json({ message: auth.error.message });

    const result = validProductInput(req.body);
    if (result.error) return res.status(400).json({ message: result.error });
    if (result.product.image_path && !result.product.image_path.startsWith(`${auth.user.id}/`)) {
      return res.status(400).json({ message: 'You can only use an image you uploaded.' });
    }

    const { data, error } = await auth.supabase
      .from('products_marketly')
      .insert({ ...result.product, created_by: auth.user.id })
      .select()
      .single();

    if (error) throw error;
    res.status(201).json(presentProduct(auth.supabase, data));
  } catch (error) {
    next(error);
  }
});

router.put('/products/:id', async (req, res, next) => {
  try {
    const auth = await getAuthenticatedSupabaseClient(req);
    if (auth.error) return res.status(auth.error.status).json({ message: auth.error.message });

    const result = validProductInput(req.body);
    if (result.error) return res.status(400).json({ message: result.error });
    if (result.product.image_path && !result.product.image_path.startsWith(`${auth.user.id}/`)) {
      return res.status(400).json({ message: 'You can only use an image you uploaded.' });
    }

    const { data, error } = await auth.supabase
      .from('products_marketly')
      .update(result.product)
      .eq('id', req.params.id)
      .select()
      .maybeSingle();

    if (error) throw error;
    if (!data) return res.status(404).json({ message: 'Product not found or you do not own it.' });
    res.json(presentProduct(auth.supabase, data));
  } catch (error) {
    next(error);
  }
});

router.delete('/products/:id', async (req, res, next) => {
  try {
    const auth = await getAuthenticatedSupabaseClient(req);
    if (auth.error) return res.status(auth.error.status).json({ message: auth.error.message });

    const { data, error } = await auth.supabase
      .from('products_marketly')
      .delete()
      .eq('id', req.params.id)
      .select('id')
      .maybeSingle();

    if (error) throw error;
    if (!data) return res.status(404).json({ message: 'Product not found or you do not own it.' });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

export default router;
