import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import multer from 'multer';
import { env } from '../config/env.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { badRequest } from '../utils/httpError.js';

const receive = multer({ storage: multer.memoryStorage(), limits: { fileSize: 4 * 1024 * 1024, files: 1 } }).single('image');

/** O tipo e decidido pelo conteudo do arquivo, nunca pelo nome ou Content-Type. */
function detectExtension(buffer) {
  if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'jpg';
  if (buffer.toString('latin1', 0, 4) === 'RIFF' && buffer.toString('latin1', 8, 12) === 'WEBP') return 'webp';
  return null;
}

const store = asyncHandler(async (req, res, next) => {
  if (!req.file) throw badRequest('Selecione uma imagem.');
  const extension = detectExtension(req.file.buffer);
  if (!extension) throw badRequest('Formato não aceito. Envie uma imagem PNG, JPG ou WebP.');
  const name = `${crypto.randomUUID()}.${extension}`;
  await fs.mkdir(env.uploadsDir, { recursive: true });
  await fs.writeFile(path.join(env.uploadsDir, name), req.file.buffer);
  req.uploadedUrl = `/uploads/${name}`;
  next();
});

export const uploadImage = [receive, store];
