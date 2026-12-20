import formidable from 'formidable';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = path.join(__dirname, '..', 'uploads');

export async function parsePostForm(req) {
  await mkdir(uploadDir, { recursive: true });

  const form = formidable({
    uploadDir,
    keepExtensions: true,
    multiples: true,
    maxFileSize: 10 * 1024 * 1024,
  });

  const [fields, files] = await form.parse(req);

  let imageFiles = files.images || [];
  if (!Array.isArray(imageFiles)) {
    imageFiles = [imageFiles];
  }

  const imagePaths = imageFiles.map((file) => {
    const filename = path.basename(file.filepath);
    return `/uploads/${filename}`;
  });

  const title = Array.isArray(fields.title) ? fields.title[0] : fields.title;
  const content = Array.isArray(fields.content) ? fields.content[0] : fields.content;
  const keepImagesField = Array.isArray(fields.keepImages)
    ? fields.keepImages[0]
    : fields.keepImages;
  let keepImages = [];

  if (keepImagesField) {
    try {
      keepImages = JSON.parse(keepImagesField);
    } catch {
      const error = new Error('Список изображений имеет неверный формат');
      error.status = 400;
      error.userMessage = error.message;
      throw error;
    }

    if (
      !Array.isArray(keepImages) ||
      keepImages.some(
        (image) =>
          typeof image !== 'string' || image !== `/uploads/${path.basename(image)}`,
      )
    ) {
      const error = new Error('Список изображений имеет неверный формат');
      error.status = 400;
      error.userMessage = error.message;
      throw error;
    }
  }

  return {
    title,
    content,
    images: imagePaths,
    keepImages,
  };
}
