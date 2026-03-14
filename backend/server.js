require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const morgan = require('morgan');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();

// Security Middleware
app.use(helmet());
app.use(morgan('dev'));

// CORS Configuration
const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'];
app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ['POST', 'GET'],
  credentials: true
}));

// Rate Limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 50,
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// Multer Configuration for Image Upload
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  }
});

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Helper: Convert file to generative part
function fileToGenerativePart(buffer, mimeType) {
  return {
    inlineData: {
      data: buffer.toString('base64'),
      mimeType
    },
  };
}

// Routes

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Image to Prompt
app.post('/api/image-to-prompt', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image uploaded' });
    }

    const model = genAI.getGenerativeModel({ model: "gemini-pro-vision" });

    const prompt = `Analyze this image and create a detailed AI art prompt with the following structure. Be specific and professional:

1. Main Subject: Describe the primary subject in detail
2. Environment: Describe the setting/background
3. Lighting: Describe lighting conditions (cinematic, natural, neon, etc.)
4. Camera Type: Suggest camera type and lens (e.g., DSLR, 85mm lens, shallow depth of field)
5. Art Style: Describe the artistic style (photorealistic, cyberpunk, oil painting, etc.)
6. Composition: Describe framing and composition rules used
7. Color Palette: Describe dominant colors and mood
8. Rendering Quality: Add quality tags (8k, highly detailed, masterpiece, etc.)

Format the output as a single cohesive prompt that could be used in Midjourney, Stable Diffusion, or DALL-E. Make it flow naturally as one sentence/paragraph, not as a list.

Example format: "cinematic portrait of a cyberpunk samurai, neon-lit Tokyo street, volumetric lighting, 85mm lens, shallow depth of field, photorealistic, 8k resolution, hyper detailed"`;

    const imagePart = fileToGenerativePart(req.file.buffer, req.file.mimetype);
    
    const result = await model.generateContent([prompt, imagePart]);
    const response = await result.response;
    const text = response.text();

    res.json({
      success: true,
      prompt: text,
      metadata: {
        originalName: req.file.originalname,
        size: req.file.size,
        mimeType: req.file.mimetype
      }
    });

  } catch (error) {
    console.error('Image to Prompt Error:', error);
    res.status(500).json({ 
      error: 'Failed to generate prompt', 
      details: process.env.NODE_ENV === 'development' ? error.message : undefined 
    });
  }
});

// Prompt Enhancer
app.post('/api/enhance-prompt', express.json(), async (req, res) => {
  try {
    const { prompt, style = 'photorealistic' } = req.body;
    
    if (!prompt) {
      return res.status(400).json({ error: 'No prompt provided' });
    }

    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    
    const enhancementPrompt = `Enhance this basic AI image prompt into a professional, detailed prompt for ${style} style.

Original: "${prompt}"

Rules:
- Add artistic details, lighting, camera settings, and quality modifiers
- Maintain the original subject/intent
- Add specific style descriptors
- Include technical quality tags (8k, highly detailed, etc.)
- Format as a single flowing paragraph

Output only the enhanced prompt, nothing else.`;

    const result = await model.generateContent(enhancementPrompt);
    const response = await result.response;
    const text = response.text();

    res.json({
      success: true,
      original: prompt,
      enhanced: text,
      style: style
    });

  } catch (error) {
    console.error('Prompt Enhancement Error:', error);
    res.status(500).json({ error: 'Failed to enhance prompt' });
  }
});

// Generate Image (Mock endpoint - integrate with Pollinations, Midjourney, or Stable Diffusion API)
app.post('/api/generate-image', express.json(), async (req, res) => {
  try {
    const { prompt, width = 1024, height = 1024 } = req.body;
    
    if (!prompt) {
      return res.status(400).json({ error: 'No prompt provided' });
    }

    // Here you would integrate with your image generation API
    // For example, using Pollinations: https://image.pollinations.ai/prompt/{encoded_prompt}
    // Or Stability AI, Midjourney API, etc.
    
    // Mock response with Pollinations URL structure
    const encodedPrompt = encodeURIComponent(prompt);
    const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=${width}&height=${height}&nologo=true`;

    res.json({
      success: true,
      imageUrl: imageUrl,
      prompt: prompt,
      metadata: {
        width,
        height,
        generatedAt: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Image Generation Error:', error);
    res.status(500).json({ error: 'Failed to generate image' });
  }
});

// Error Handling
app.use((error, req, res, next) => {
  console.error('Server Error:', error);
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File too large. Max 10MB.' });
    }
  }
  res.status(500).json({ 
    error: error.message || 'Internal server error' 
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🔒 Secure API Server running on port ${PORT}`);
  console.log(`🤖 Gemini AI Integration Active`);
});