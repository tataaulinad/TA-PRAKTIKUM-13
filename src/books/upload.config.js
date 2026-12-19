import { UnprocessableEntityException } from '@nestjs/common';
import { existsSync, mkdirSync, unlinkSync } from 'node:fs';
import { extname } from 'node:path';
import { diskStorage } from 'multer';

const UPLOAD_DIR = 'uploads/covers';
const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2 MB
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png'];
const ALLOWED_MIMES = ['image/jpeg', 'image/png'];

mkdirSync(UPLOAD_DIR, { recursive: true });

export function deleteStoredFile(filePath) {
  if (filePath && existsSync(filePath)) unlinkSync(filePath);
}

function coverError(message) {
  return new UnprocessableEntityException({
    message: 'Data yang dikirim tidak valid',
    errors: { cover: [message] },
  });
}

export function validateFileSize(file) {
  if (file && file.size > MAX_FILE_SIZE) {
    deleteStoredFile(file.path);
    throw coverError('Ukuran file cover maksimal 2 MB (2048 KB).');
  }
}

export const coverFileOptions = {
  storage: diskStorage({
    destination: UPLOAD_DIR,
    filename: (request, file, callback) => {
      const name = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      callback(null, name + extname(file.originalname).toLowerCase());
    },
  }),
  fileFilter: (request, file, callback) => {
    const ext = extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext) || !ALLOWED_MIMES.includes(file.mimetype)) {
      return callback(coverError('Format file cover harus jpg, jpeg, atau png.'), false);
    }
    callback(null, true);
  },
};
