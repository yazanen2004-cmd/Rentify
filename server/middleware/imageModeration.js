const tf = require('@tensorflow/tfjs');
const nsfw = require('nsfwjs');
const mobilenet = require('@tensorflow-models/mobilenet');
const blazeface = require('@tensorflow-models/blazeface');
const fs = require('fs');
const jpeg = require('jpeg-js');
const { PNG } = require('pngjs');

let nsfwModel = null;
let mobileNetModel = null;
let faceModel = null;
let modelsReady = false;

// Property-related labels that MobileNet might detect
const PROPERTY_LABELS = [
  'house', 'home', 'building', 'apartment', 'room', 'bedroom', 'bathroom',
  'kitchen', 'living room', 'dining room', 'window', 'door', 'balcony',
  'patio', 'garden', 'yard', 'pool', 'swimming pool', 'garage', 'fence',
  'roof', 'ceiling', 'floor', 'wall', 'staircase', 'stairs', 'hallway',
  'corridor', 'lobby', 'terrace', 'villa', 'mansion', 'cottage', 'cabin',
  'barn', 'studio', 'loft', 'penthouse', 'tower',
  'hotel', 'motel', 'resort',
  'mobile home', 'trailer', 'shed', 'greenhouse',
  // Furniture/interior
  'couch', 'sofa', 'bed', 'chair', 'table', 'desk', 'shelf', 'bookcase',
  'wardrobe', 'cabinet', 'drawer', 'lamp', 'chandelier', 'curtain',
  'carpet', 'rug', 'pillow', 'blanket', 'towel', 'mirror',
  'bathtub', 'shower', 'sink', 'toilet', 'faucet', 'oven', 'stove',
  'refrigerator', 'microwave', 'dishwasher', 'washing machine',
  'television', 'monitor', 'screen', 'air conditioner',
  // Outdoor/landscape related to property
  'lawn', 'driveway', 'sidewalk', 'street', 'road', 'parking',
  'landscape', 'park', 'fountain', 'bench', 'gazebo',
  // Architecture
  'arch', 'column', 'pillar', 'brick', 'stone', 'tile',
  'concrete', 'wood', 'glass', 'steel', 'iron', 'railing',
  // Broader categories
  'real estate', 'property', 'architecture', 'interior', 'exterior',
  'construction', 'renovation', 'decoration', 'furniture',
  // Common MobileNet class names for property items
  'sliding door', 'patio', 'doormat', 'window shade', 'window screen',
  'shower curtain', 'toilet seat', 'washbasin', 'tub', 'Dutch oven',
  'dining table', 'studio couch', 'four-poster', 'bookshop', 'library',
  'china cabinet', 'entertainment center', 'television', 'home theater',
];

/** Decode image buffer to tf.Tensor3D */
function decodeImage(buffer, mimetype) {
  let rawData, width, height;

  if (mimetype === 'image/png') {
    const png = PNG.sync.read(buffer);
    width = png.width;
    height = png.height;
    // PNG has RGBA, we need RGB
    const rgbData = new Uint8Array(width * height * 3);
    for (let i = 0; i < width * height; i++) {
      rgbData[i * 3] = png.data[i * 4];
      rgbData[i * 3 + 1] = png.data[i * 4 + 1];
      rgbData[i * 3 + 2] = png.data[i * 4 + 2];
    }
    rawData = rgbData;
  } else {
    // JPEG and others
    const rawImage = jpeg.decode(buffer, { useTArray: true, formatAsRGBA: false });
    width = rawImage.width;
    height = rawImage.height;
    rawData = rawImage.data;
  }

  return tf.tensor3d(rawData, [height, width, 3], 'int32');
}

/** Load models on first use */
async function loadModels() {
  if (modelsReady) return;

  try {
    if (!nsfwModel) {
      console.log('[Moderation] Loading NSFW model...');
      nsfwModel = await nsfw.load();
      console.log('[Moderation] NSFW model loaded.');
    }
    if (!mobileNetModel) {
      console.log('[Moderation] Loading MobileNet model...');
      mobileNetModel = await mobilenet.load({ version: 2, alpha: 0.5 }); // smaller/faster variant
      console.log('[Moderation] MobileNet model loaded.');
    }
    if (!faceModel) {
      console.log('[Moderation] Loading BlazeFace model...');
      faceModel = await blazeface.load();
      console.log('[Moderation] BlazeFace model loaded.');
    }
    modelsReady = true;
  } catch (err) {
    console.error('[Moderation] Failed to load models:', err.message);
  }
}

/** Analyze a single image file */
async function analyzeImage(filePath, mimetype) {
  await loadModels();

  if (!modelsReady) {
    // Models failed to load — allow upload
    return { allowed: true, reason: 'Moderation unavailable' };
  }

  const imageBuffer = fs.readFileSync(filePath);
  const imageTensor = decodeImage(imageBuffer, mimetype);

  try {
    // 1) NSFW check
    const nsfwPredictions = await nsfwModel.classify(imageTensor);
    const nsfwResult = {};
    for (const pred of nsfwPredictions) {
      nsfwResult[pred.className] = pred.probability;
    }

    if ((nsfwResult['Porn'] || 0) > 0.3 || (nsfwResult['Hentai'] || 0) > 0.3) {
      return { allowed: false, reason: 'Image contains explicit content and cannot be uploaded.' };
    }
    if ((nsfwResult['Sexy'] || 0) > 0.5) {
      return { allowed: false, reason: 'Image contains inappropriate content for a property listing.' };
    }

    // 2) MobileNet classification
    const predictions = await mobileNetModel.classify(imageTensor);

    const isPropertyRelated = predictions.some(pred => {
      const label = pred.className.toLowerCase();
      return PROPERTY_LABELS.some(propLabel =>
        label.includes(propLabel) || propLabel.includes(label)
      );
    });

    // Reject if MobileNet detects non-property content
    const topConfidence = predictions[0]?.probability || 0;
    if (!isPropertyRelated && topConfidence > 0.15) {
      const labels = predictions.slice(0, 3).map(p => p.className).join(', ');
      return {
        allowed: false,
        reason: `Image doesn't appear to be property-related (detected: ${labels}). Please upload photos of the property.`,
      };
    }

    return { allowed: true, labels: predictions.map(p => p.className) };
  } finally {
    imageTensor.dispose();
  }
}

/**
 * Express middleware: validates uploaded image files.
 * Skips video files. Attach after multer.
 */
async function moderateImages(req, res, next) {
  if (!req.files || req.files.length === 0) {
    return next();
  }

  const imageFiles = req.files.filter(f =>
    f.mimetype === 'image/jpeg' || f.mimetype === 'image/png'
  );

  if (imageFiles.length === 0) {
    return next();
  }

  try {
    for (const file of imageFiles) {
      const result = await analyzeImage(file.path, file.mimetype);
      if (!result.allowed) {
        // Delete all uploaded files
        for (const f of req.files) {
          try { fs.unlinkSync(f.path); } catch {}
        }
        return res.status(400).json({
          success: false,
          error: result.reason,
          moderation: true,
        });
      }
    }
    next();
  } catch (err) {
    console.error('[Moderation] Error:', err.message);
    // Fail open — allow upload if moderation crashes
    next();
  }
}

/**
 * Analyze an avatar image: reject drawings/anime/cartoons and explicit content.
 * Returns { allowed, reason }.
 */
async function analyzeAvatar(filePath, mimetype) {
  await loadModels();

  if (!modelsReady) {
    return { allowed: true, reason: 'Moderation unavailable' };
  }

  const imageBuffer = fs.readFileSync(filePath);
  const imageTensor = decodeImage(imageBuffer, mimetype);

  try {
    const nsfwPredictions = await nsfwModel.classify(imageTensor);
    const scores = {};
    for (const pred of nsfwPredictions) {
      scores[pred.className] = pred.probability;
    }

    console.log('[Avatar Moderation] NSFW scores:', JSON.stringify(scores));

    if ((scores['Porn'] || 0) > 0.3 || (scores['Hentai'] || 0) > 0.3) {
      return { allowed: false, reason: 'Image contains explicit content.' };
    }
    if ((scores['Sexy'] || 0) > 0.5) {
      return { allowed: false, reason: 'Image contains inappropriate content.' };
    }
    if ((scores['Drawing'] || 0) > 0.3) {
      return { allowed: false, reason: 'Please upload a real photo of yourself, not a drawing or cartoon.' };
    }

    // Face detection — require a human face
    const faces = await faceModel.estimateFaces(imageTensor, false);
    console.log('[Avatar Moderation] Faces detected:', faces.length);
    if (faces.length === 0) {
      return { allowed: false, reason: 'No face detected. Please upload a clear photo of yourself.' };
    }

    return { allowed: true };
  } finally {
    imageTensor.dispose();
  }
}

// Pre-load models at startup
loadModels().catch(() => {});

module.exports = { moderateImages, analyzeImage, analyzeAvatar };
