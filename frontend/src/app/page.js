'use client';

import { useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Sparkles, Zap, Shield, Globe } from 'lucide-react';
import Navbar from '../components/Navbar';
import ImageUploader from '../components/ImageUploader';
import PromptResult from '../components/PromptResult';
import PromptBuilder from '../components/PromptBuilder';

export default function Home() {
  const [uploadedFile, setUploadedFile] = useState(null);
  const [generatedPrompt, setGeneratedPrompt] = useState(null);
  const [metadata, setMetadata] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleUpload = async (file) => {
    if (!file) {
      setUploadedFile(null);
      setGeneratedPrompt(null);
      return;
    }

    setUploadedFile(file);
    setIsLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/image-to-prompt`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      setGeneratedPrompt(response.data.prompt);
      setMetadata(response.data.metadata);
    } catch (err) {
      console.error('Upload error:', err);
      setError(err.response?.data?.error || 'Failed to analyze image. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-950">
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
              Transform Images into{' '}
              <span className="gradient-text">AI Prompts</span>
            </h1>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10">
              Upload any image and convert it into detailed, professional prompts for Midjourney, Stable Diffusion, and DALL-E.
            </p>
          </motion.div>

          {/* Main Upload Interface */}
          <div className="mt-12">
            <ImageUploader onUpload={handleUpload} isLoading={isLoading} />
            
            {error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 max-w-3xl mx-auto"
              >
                {error}
              </motion.div>
            )}

            {generatedPrompt && (
              <PromptResult 
                prompt={generatedPrompt} 
                metadata={metadata}
              />
            )}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-gray-900/50 border-y border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl bg-gray-900 border border-gray-800 hover:border-gray-700 transition-colors">
              <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center mb-4">
                <Sparkles className="h-6 w-6 text-blue-500" />
              </div>
              <h3 className="text-xl font-semibold mb-2">AI Analysis</h3>
              <p className="text-gray-400">Advanced computer vision detects subjects, lighting, camera settings, and artistic styles.</p>
            </div>
            
            <div className="p-6 rounded-2xl bg-gray-900 border border-gray-800 hover:border-gray-700 transition-colors">
              <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center mb-4">
                <Zap className="h-6 w-6 text-purple-500" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Prompt Enhancer</h3>
              <p className="text-gray-400">Automatically improve basic prompts into professional-grade descriptions with quality tags.</p>
            </div>
            
            <div className="p-6 rounded-2xl bg-gray-900 border border-gray-800 hover:border-gray-700 transition-colors">
              <div className="w-12 h-12 bg-pink-500/10 rounded-xl flex items-center justify-center mb-4">
                <Globe className="h-6 w-6 text-pink-500" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Multi-Platform</h3>
              <p className="text-gray-400">Generate prompts optimized for Midjourney, Stable Diffusion, DALL-E 3, and Leonardo AI.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Prompt Builder Section */}
      <section className="py-20">
        <PromptBuilder />
      </section>

      {/* SEO Content Section */}
      <section className="py-20 bg-gray-900/30 border-t border-gray-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold mb-8 text-center">Free AI Prompt Generator</h2>
          <div className="prose prose-invert max-w-none">
            <p className="text-gray-400 mb-6">
              PromptVision AI is the ultimate tool for converting images to text prompts. Whether you're looking for a 
              <strong> Midjourney prompt generator</strong>, <strong>Stable Diffusion prompt creator</strong>, or a 
              <strong> DALL-E description tool</strong>, our AI-powered platform delivers professional results.
            </p>
            
            <div className="grid md:grid-cols-2 gap-6 mt-8">
              <div className="p-6 bg-gray-900 rounded-xl border border-gray-800">
                <h3 className="text-lg font-semibold mb-3 text-blue-400">Image to Prompt AI</h3>
                <p className="text-sm text-gray-400">
                  Upload any photo and get detailed descriptions including camera settings, lighting analysis, 
                  and composition details perfect for AI image recreation.
                </p>
              </div>
              
              <div className="p-6 bg-gray-900 rounded-xl border border-gray-800">
                <h3 className="text-lg font-semibold mb-3 text-purple-400">Prompt Enhancement</h3>
                <p className="text-sm text-gray-400">
                  Turn simple ideas like "cat astronaut" into professional prompts with style references, 
                  quality modifiers, and technical specifications.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-gray-800 bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-blue-500" />
            <span className="font-bold gradient-text">PromptVision AI</span>
          </div>
          <p className="text-gray-500 text-sm">
            © 2024 PromptVision AI. Secure AI prompt generation.
          </p>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Shield className="h-4 w-4" />
            API Keys Secured Server-Side
          </div>
        </div>
      </footer>
    </main>
  );
}