import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';

export const PRIVATE_TASKS_UPLOAD_PATH = path.join(process.cwd(), 'src', 'private', 'uploads', 'tasks');
fs.mkdirSync(PRIVATE_TASKS_UPLOAD_PATH, { recursive: true });

const ALLOWED_EXTENSIONS = new Set([
  '.doc', '.docx',
  '.pdf',
  '.png', '.jpg', '.jpeg', '.webp',
  '.zip', '.rar'
]);

const ALLOWED_MIMETYPES = new Set([
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
  'application/zip',
  'application/x-zip-compressed',
  'application/vnd.rar',
  'application/x-rar-compressed',
  'application/octet-stream'
]);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, PRIVATE_TASKS_UPLOAD_PATH);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(path.basename(file.originalname)).toLowerCase();
    const safeExt = ALLOWED_EXTENSIONS.has(ext) ? ext : '';
    const uniqueName = `${Date.now()}-${crypto.randomUUID()}${safeExt}`;
    cb(null, uniqueName);
  }
});

const uploadTaskFile = multer({
  storage,
  limits: {
    fileSize: 15 * 1024 * 1024, // 15 MB
    files: 1
  },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(path.basename(file.originalname)).toLowerCase();

    if (ALLOWED_EXTENSIONS.has(ext) && ALLOWED_MIMETYPES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Formato de archivo no permitido (solo Word, PDF, imagen, RAR o ZIP)'), false);
    }
  }
});

export const uploadTaskSubmission = (req, res, next) => {
  uploadTaskFile.single('file')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    next();
  });
};

export default uploadTaskFile;
