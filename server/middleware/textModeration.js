const tf = require('@tensorflow/tfjs');

/**
 * Property Description Text Classifier
 *
 * Uses TF.js to build word vectors and compute cosine similarity
 * between the user's description and property-related reference texts.
 * No external API needed — runs entirely locally.
 */

// Reference property descriptions (what good descriptions look like)
const PROPERTY_REFERENCES = [
  "spacious apartment with two bedrooms and a living room, fully furnished with modern kitchen",
  "beautiful villa with swimming pool, garden and parking, three floors with five bedrooms",
  "cozy studio near downtown, air conditioned with balcony and city view",
  "newly renovated house with large living area, three bathrooms, and covered parking",
  "luxury penthouse with rooftop terrace, two master bedrooms, modern appliances",
  "furnished flat for rent, close to university, includes wifi, washing machine and elevator",
  "chalet with private pool and barbecue area, perfect for families, four bedrooms",
  "farm house with large garden, outdoor seating area, quiet neighborhood",
  "modern apartment in the city center, walking distance to shops and restaurants",
  "ground floor apartment with private entrance, two bedrooms, storage room",
  "شقة واسعة مفروشة بالكامل مع غرفتين نوم وصالة ومطبخ حديث",
  "فيلا فاخرة مع مسبح وحديقة وموقف سيارات",
  "ستوديو مريح قريب من وسط المدينة مع شرفة وتكييف",
  "منزل مجدد حديثاً مع صالة كبيرة وثلاث حمامات",
  "شاليه مع مسبح خاص ومنطقة شواء مناسب للعائلات",
];

// Property-related vocabulary (English + Arabic)
const PROPERTY_VOCAB = new Set([
  // English
  'apartment', 'flat', 'house', 'villa', 'chalet', 'studio', 'penthouse', 'farm',
  'bedroom', 'bathroom', 'kitchen', 'living', 'room', 'floor', 'balcony', 'terrace',
  'garden', 'pool', 'parking', 'garage', 'elevator', 'furnished', 'unfurnished',
  'rent', 'rental', 'lease', 'monthly', 'daily', 'yearly', 'tenant', 'landlord',
  'spacious', 'cozy', 'modern', 'renovated', 'luxury', 'affordable',
  'air', 'conditioning', 'heating', 'wifi', 'internet', 'washer', 'dryer',
  'view', 'city', 'sea', 'mountain', 'quiet', 'neighborhood', 'downtown',
  'building', 'entrance', 'storage', 'rooftop', 'lobby', 'security',
  'sqm', 'meters', 'area', 'size', 'location', 'near', 'close',
  'bedrooms', 'bathrooms', 'rooms', 'floors', 'walls', 'ceiling',
  'furniture', 'appliances', 'fridge', 'oven', 'stove', 'microwave',
  'shower', 'bathtub', 'sink', 'toilet', 'closet', 'wardrobe', 'cabinet',
  'window', 'door', 'curtain', 'tile', 'marble', 'wood', 'carpet',
  // Arabic
  'شقة', 'فيلا', 'منزل', 'بيت', 'شاليه', 'ستوديو', 'مزرعة',
  'غرفة', 'نوم', 'حمام', 'مطبخ', 'صالة', 'صالون', 'شرفة',
  'حديقة', 'مسبح', 'موقف', 'مصعد', 'مفروشة', 'مفروش',
  'إيجار', 'أجار', 'شهري', 'يومي', 'سنوي',
  'واسعة', 'مريح', 'حديث', 'فاخر', 'مجدد',
  'تكييف', 'تدفئة', 'انترنت', 'غسالة', 'مجفف',
  'إطلالة', 'مدينة', 'بحر', 'جبل', 'هادئ',
  'بناية', 'عمارة', 'مدخل', 'سطح', 'أمن', 'حراسة',
  'متر', 'مساحة', 'موقع', 'قريب',
  'أثاث', 'ثلاجة', 'فرن', 'غاز', 'ميكروويف',
  'دش', 'مغسلة', 'خزانة', 'نافذة', 'باب', 'ستارة', 'بلاط', 'رخام',
  'طابق', 'أرضي', 'سقف', 'جدار',
]);

// Spam/irrelevant patterns
const SPAM_PATTERNS = [
  /([a-zA-Z])\1{5,}/,    // Repeated Latin characters: aaaaaa
  /^[0-9\s+()-]+$/,      // Only phone numbers
  /(http|www\.|\.com)/i,  // URLs
];

/**
 * Tokenize text into lowercase words
 */
function tokenize(text) {
  return text.toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')  // Keep all Unicode letters + digits
    .split(/\s+/)
    .filter(w => w.length > 1);
}

/**
 * Build vocabulary from all texts and convert to TF-IDF-like vectors using TF.js
 */
function buildVocabIndex(texts) {
  const vocab = new Map();
  let idx = 0;
  for (const text of texts) {
    for (const word of tokenize(text)) {
      if (!vocab.has(word)) vocab.set(word, idx++);
    }
  }
  return vocab;
}

/**
 * Convert text to a TF vector
 */
function textToVector(text, vocabIndex) {
  const vec = new Float32Array(vocabIndex.size);
  const tokens = tokenize(text);
  for (const token of tokens) {
    const idx = vocabIndex.get(token);
    if (idx !== undefined) vec[idx] += 1;
  }
  return vec;
}

/**
 * Compute cosine similarity between two vectors using TF.js
 */
function cosineSimilarity(a, b) {
  const tensorA = tf.tensor1d(a);
  const tensorB = tf.tensor1d(b);

  const dotProduct = tf.sum(tf.mul(tensorA, tensorB));
  const normA = tf.norm(tensorA);
  const normB = tf.norm(tensorB);
  const denom = tf.mul(normA, normB);

  const similarity = tf.div(dotProduct, tf.add(denom, 1e-8));
  const result = similarity.dataSync()[0];

  // Clean up tensors
  tensorA.dispose();
  tensorB.dispose();
  dotProduct.dispose();
  normA.dispose();
  normB.dispose();
  denom.dispose();
  similarity.dispose();

  return result;
}

// Pre-build vocabulary index from reference texts + property vocab
const allTexts = [...PROPERTY_REFERENCES, [...PROPERTY_VOCAB].join(' ')];
const vocabIndex = buildVocabIndex(allTexts);

// Pre-compute reference vectors
const referenceVectors = PROPERTY_REFERENCES.map(ref => textToVector(ref, vocabIndex));

/**
 * Analyze if a description is property-related
 * Returns { allowed: boolean, reason?: string, score: number }
 */
function analyzeDescription(text) {
  if (!text || text.trim().length === 0) {
    return { allowed: false, reason: 'Description is required.', score: 0 };
  }

  const trimmed = text.trim();

  // Check minimum length
  if (trimmed.length < 20) {
    return { allowed: false, reason: 'Description is too short. Please write at least 20 characters describing the property.', score: 0 };
  }

  // Check spam patterns
  for (const pattern of SPAM_PATTERNS) {
    if (pattern.test(trimmed)) {
      return { allowed: false, reason: 'Description appears to contain spam or invalid content.', score: 0 };
    }
  }

  // Count property-related keywords
  const tokens = tokenize(trimmed);
  const propertyKeywordCount = tokens.filter(t => PROPERTY_VOCAB.has(t)).length;
  const keywordRatio = tokens.length > 0 ? propertyKeywordCount / tokens.length : 0;

  // Compute similarity with reference property descriptions
  const textVec = textToVector(trimmed, vocabIndex);
  const similarities = referenceVectors.map(refVec => cosineSimilarity(textVec, refVec));
  const maxSimilarity = Math.max(...similarities);

  // Combined score: keyword ratio (40%) + similarity (60%)
  const score = (keywordRatio * 0.4) + (maxSimilarity * 0.6);

  // Decision thresholds
  if (propertyKeywordCount === 0) {
    return {
      allowed: false,
      reason: 'Description doesn\'t appear to be about a property. Please describe the property features, rooms, amenities, etc.',
      score,
    };
  }

  if (propertyKeywordCount < 2 && maxSimilarity < 0.1) {
    return {
      allowed: false,
      reason: 'Please include more details about the property (e.g., number of rooms, amenities, location features).',
      score,
    };
  }

  return { allowed: true, score };
}

/**
 * Analyze if a title is property-related
 */
function analyzeTitle(text) {
  if (!text || text.trim().length < 5) {
    return { allowed: false, reason: 'Listing title must be at least 5 characters.' };
  }

  const trimmed = text.trim();

  if (trimmed.length > 100) {
    return { allowed: false, reason: 'Listing title must be under 100 characters.' };
  }

  // Check spam
  for (const pattern of SPAM_PATTERNS) {
    if (pattern.test(trimmed)) {
      return { allowed: false, reason: 'Title appears to contain spam or invalid content.' };
    }
  }

  const tokens = tokenize(trimmed);
  const propertyKeywordCount = tokens.filter(t => PROPERTY_VOCAB.has(t)).length;

  // For short titles (under 8 words), require at least 1 property keyword
  if (tokens.length <= 8 && propertyKeywordCount === 0) {
    return {
      allowed: false,
      reason: 'Title should describe a property (e.g., "Spacious 2BR apartment near downtown").',
    };
  }

  return { allowed: true };
}

/**
 * Express middleware: validates property title and description in request body
 */
function moderateDescription(req, res, next) {
  // Validate title
  const title = req.body?.title;
  if (title) {
    const titleResult = analyzeTitle(title);
    if (!titleResult.allowed) {
      return res.status(400).json({
        success: false,
        error: titleResult.reason,
        moderation: true,
      });
    }
  }

  // Validate description
  const description = req.body?.description;
  if (!description) {
    return next();
  }

  const result = analyzeDescription(description);

  if (!result.allowed) {
    return res.status(400).json({
      success: false,
      error: result.reason,
      moderation: true,
    });
  }

  next();
}

module.exports = { moderateDescription, analyzeDescription, analyzeTitle };
