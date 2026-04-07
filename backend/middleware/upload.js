import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

// Local storage for development (switch to cloudinary for production)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'text/csv',
    'application/json',
    'text/plain',
    'image/jpeg',
    'image/png',
    'image/gif',
    'application/octet-stream' // for FASTA/FASTQ
  ];

  const allowedExtensions = ['.csv', '.json', '.txt', '.fasta', '.fastq', '.fa', '.fq', '.jpg', '.jpeg', '.png', '.gif', '.nc', '.netcdf'];
  
  const ext = path.extname(file.originalname).toLowerCase();
  
  if (allowedTypes.includes(file.mimetype) || allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error(`File type not allowed: ${file.mimetype}`), false);
  }
};

export const uploadMiddleware = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB
  }
});

export default uploadMiddleware;
