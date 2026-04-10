const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const db = require('../config/db');
const fs = require('fs');
const { moderateImages, analyzeAvatar } = require('../middleware/imageModeration');

// Configure multer storage — saves to /public/uploads/ with unique filenames
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'public', 'uploads'));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const name = crypto.randomBytes(16).toString('hex') + ext;
    cb(null, name);
  },
});

// File filter — accept images and videos
const fileFilter = (req, file, cb) => {
  const allowed = [
    'image/jpeg', 'image/png', 'image/webp', 'image/avif',
    'video/mp4', 'video/webm', 'video/quicktime',
  ];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only JPEG, PNG, WebP, AVIF images and MP4, WebM, MOV videos are allowed'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB max per file (videos can be large)
});

// @desc    Upload a single image
// @route   POST /api/upload
const uploadSingle = [
  upload.single('image'),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No image file provided' });
    }
    const url = `/uploads/${req.file.filename}`;
    res.status(201).json({ success: true, data: { url, filename: req.file.filename } });
  },
];

// @desc    Upload multiple images (up to 10)
// @route   POST /api/upload/multiple
const uploadMultiple = [
  upload.array('images', 10),
  (req, res) => {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, error: 'No image files provided' });
    }
    const urls = req.files.map(f => ({
      url: `/uploads/${f.filename}`,
      filename: f.filename,
    }));
    res.status(201).json({ success: true, data: urls });
  },
];

// @desc    Upload images for a specific property
// @route   POST /api/upload/property/:propertyId
const uploadPropertyImages = [
  upload.array('images', 10),
  moderateImages,
  async (req, res) => {
    try {
      const { propertyId } = req.params;
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({ success: false, error: 'No image files provided' });
      }

      const results = [];
      // Find the first image file (not video) to use as thumbnail
      const firstImageFile = req.files.find(f => f.mimetype.startsWith('image/'));
      let thumbnailSet = false;

      for (let i = 0; i < req.files.length; i++) {
        const file = req.files[i];
        const url = `/uploads/${file.filename}`;
        const isPrimary = firstImageFile ? (file === firstImageFile) : (i === 0);

        const result = await db.query(
          `INSERT INTO property_images (property_id, image_url, is_primary, sort_order)
           VALUES ($1, $2, $3, $4) RETURNING *`,
          [propertyId, url, isPrimary, i]
        );
        results.push(result.rows[0]);

        // Set the first image (not video) as the property's main thumbnail
        if (isPrimary && !thumbnailSet) {
          await db.query(
            'UPDATE properties SET image_url = $1 WHERE id = $2',
            [url, propertyId]
          );
          thumbnailSet = true;
        }
      }

      res.status(201).json({ success: true, data: results });
    } catch (err) {
      console.error('Error uploading property images:', err);
      res.status(500).json({ success: false, error: 'Server Error' });
    }
  },
];

// @desc    Upload avatar with face/real-photo validation
// @route   POST /api/upload/avatar
const uploadAvatar = [
  upload.single('image'),
  async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No image file provided' });
    }

    // Only validate JPEG/PNG (models need these formats)
    if (req.file.mimetype === 'image/jpeg' || req.file.mimetype === 'image/png') {
      try {
        const result = await analyzeAvatar(req.file.path, req.file.mimetype);
        if (!result.allowed) {
          try { fs.unlinkSync(req.file.path); } catch {}
          return res.status(400).json({ success: false, error: result.reason, moderation: true });
        }
      } catch (err) {
        console.error('[Avatar Moderation] Error:', err.message);
        // Fail open
      }
    }

    const url = `/uploads/${req.file.filename}`;
    res.status(201).json({ success: true, data: { url, filename: req.file.filename } });
  },
];

module.exports = { uploadSingle, uploadMultiple, uploadPropertyImages, uploadAvatar };
