const multer = require('multer');
const cloudinary = require('../config/cloudinary');

const image = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (/^image\/(jpeg|png|gif|webp)$/.test(file.mimetype)) return cb(null, true);
    cb(Object.assign(new Error('Use a JPG, PNG, GIF or WebP image'), { status: 400 }));
  },
}).single('image');

// The file stays in memory and is streamed straight to Cloudinary (Render's disk is temporary).
const uploadToCloudinary = (buffer) => {
  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    return Promise.resolve({ secure_url: `data:image/jpeg;base64,${buffer.toString('base64')}` });
  }

  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        { folder: 'social-posts', resource_type: 'image', allowed_formats: ['jpg', 'png', 'gif', 'webp'] },
        (err, result) => (err ? reject(err) : resolve(result))
      )
      .end(buffer);
  });
};

module.exports = { image, uploadToCloudinary };
