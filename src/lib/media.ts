// El backend sirve las imágenes de portada en /api/files/project/:imageName (no en /static/...).
const FILES_BASE_URL = 'http://localhost:3000/api/files/project';

export function resolveProjectImageUrl(image?: string | null): string | null {
  if (!image) return null;
  // `image` ya puede venir como URL completa (respuesta de subida real) o como
  // nombre de archivo suelto (datos de seed) — en ambos casos resolvemos a una URL válida.
  return image.startsWith('http') ? image : `${FILES_BASE_URL}/${image}`;
}
