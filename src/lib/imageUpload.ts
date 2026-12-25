/**
 * Compresses user-selected scrap photos on the client to compact JPEG data URLs
 * so up to 4 images can safely be saved inside a single Firestore inquiry document.
 */
export async function compressScrapImage(file: File, maxDim = 760, quality = 0.62): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, or WebP).');
  }
  const rawUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Unable to process the selected image.'));
    el.src = rawUrl;
  });

  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Image compression is not supported in this browser.');
  ctx.drawImage(img, 0, 0, width, height);

  let dataUrl = canvas.toDataURL('image/jpeg', quality);
  if (dataUrl.length > 180000) {
    dataUrl = canvas.toDataURL('image/jpeg', 0.42);
  }
  if (dataUrl.length > 185000) {
    throw new Error('Photo is still too large after compression. Please pick a smaller image.');
  }
  return dataUrl;
}
