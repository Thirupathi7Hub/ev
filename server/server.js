import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables
dotenv.config();

// ES6 module fix for __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve static files (for uploaded images)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
import bookingRoutes from './routes/booking.js';
import comboRoutes from './routes/combos.js';
import galleryRoutes from './routes/gallery.js';
import testimonialRoutes from './routes/testimonials.js';

app.use('/api/booking', bookingRoutes);
app.use('/api/combos', comboRoutes);
app.use('/api/gallery', galleryRoutes);
app.use('/api/testimonials', testimonialRoutes);

app.get('/', (req, res) => {
  res.type('html').send(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Elegant Events API</title>
  </head>
  <body style="margin:0;background:#101418;color:#f7f3eb;font-family:Arial,sans-serif">
    <main style="max-width:760px;margin:0 auto;padding:72px 24px">
      <p style="margin:0 0 12px;color:#d6ad60;font-size:14px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase">Luxury event management</p>
      <h1 style="margin:0 0 18px;font-family:Georgia,serif;font-size:clamp(42px,8vw,72px);font-weight:400;line-height:1">Elegant Events API</h1>
      <p style="max-width:620px;margin:0 0 40px;color:#c7cbd0;font-size:19px;line-height:1.6">The booking, event package, gallery, and testimonial services are online and connected to MongoDB.</p>
      <section style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:16px">
        <a href="/api/health" style="padding:22px;border:1px solid #3a424a;border-radius:10px;color:#f7f3eb;text-decoration:none"><strong style="display:block;margin-bottom:8px;color:#d6ad60">Health</strong>Check service status</a>
        <a href="/api/docs" style="padding:22px;border:1px solid #3a424a;border-radius:10px;color:#f7f3eb;text-decoration:none"><strong style="display:block;margin-bottom:8px;color:#d6ad60">Documentation</strong>Browse API endpoints</a>
        <a href="/api/combos" style="padding:22px;border:1px solid #3a424a;border-radius:10px;color:#f7f3eb;text-decoration:none"><strong style="display:block;margin-bottom:8px;color:#d6ad60">Packages</strong>View event packages</a>
      </section>
    </main>
  </body>
</html>`);
});

app.get('/favicon.ico', (req, res) => res.status(204).end());

// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: '💎 Luxury Events API is running perfectly!',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    version: '1.0.0'
  });
});

// API info route
app.get('/api', (req, res) => {
  res.json({
    message: '🎯 Welcome to Élégant Events API',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      combos: '/api/combos',
      gallery: '/api/gallery',
      booking: '/api/booking',
      testimonials: '/api/testimonials'
    },
    documentation: 'Available at /api/docs (coming soon)'
  });
});

// Serve API documentation (basic)
app.get('/api/docs', (req, res) => {
  res.json({
    title: 'Élégant Events API Documentation',
    description: 'Luxury Event Management System API',
    version: '1.0.0',
    endpoints: [
      {
        method: 'GET',
        path: '/api/combos',
        description: 'Get all event packages'
      },
      {
        method: 'POST',
        path: '/api/booking',
        description: 'Create a new booking'
      },
      {
        method: 'GET',
        path: '/api/gallery',
        description: 'Get gallery images'
      }
    ]
  });
});

// 404 handler for API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found',
    availableEndpoints: [
      '/api/health',
      '/api/combos',
      '/api/gallery',
      '/api/booking',
      '/api/testimonials'
    ]
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('🚨 Server Error:', error);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong!'
  });
});

// Start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('💎 Connected to MongoDB successfully!');
    
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`💎 Luxury Events API: http://localhost:${PORT}`);
      console.log(`❤️  Health check: http://localhost:${PORT}/api/health`);
      console.log(`📚 API Docs: http://localhost:${PORT}/api/docs`);
      console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

export default app;
