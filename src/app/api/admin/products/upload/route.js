import { randomUUID } from 'node:crypto';

import { requireAdmin } from '@/lib/requireAdmin';
import { getServerSupabase } from '@/lib/serverSupabase';

const bucketName = 'product-images';
const maxFileSize = 5 * 1024 * 1024;
const allowedTypes = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
};

export async function POST(request) {
  const { response } = await requireAdmin();
  if (response) return response;

  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return Response.json({ error: 'Choose an image to upload.' }, { status: 400 });
    }
    if (!allowedTypes[file.type]) {
      return Response.json({ error: 'Upload a JPG, PNG, WebP, GIF, or AVIF image.' }, { status: 400 });
    }
    if (file.size > maxFileSize) {
      return Response.json({ error: 'Image files must be 5 MB or smaller.' }, { status: 400 });
    }

    const supabase = getServerSupabase();
    const storage = supabase.storage;
    const bucketResult = await storage.createBucket(bucketName, { public: true });
    if (bucketResult.error) {
      const existingBucket = await storage.getBucket(bucketName);
      if (existingBucket.error) throw bucketResult.error;
    }

    const path = `products/${randomUUID()}.${allowedTypes[file.type]}`;
    const uploadResult = await storage.from(bucketName).upload(path, await file.arrayBuffer(), {
      contentType: file.type,
      cacheControl: '3600',
      upsert: false,
    });
    if (uploadResult.error) throw uploadResult.error;

    const { data } = storage.from(bucketName).getPublicUrl(uploadResult.data.path);
    return Response.json({ image: data.publicUrl }, { status: 201 });
  } catch (error) {
    console.error('Unable to upload product image:', error);
    return Response.json({ error: error.message || 'Unable to upload product image.' }, { status: 500 });
  }
}
