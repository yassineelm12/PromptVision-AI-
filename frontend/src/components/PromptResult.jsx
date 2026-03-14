'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Check, Wand2, Download, RefreshCw, Image as ImageIcon } from 'lucide-react';
import axios from 'axios';

export default function PromptResult({ prompt, metadata, onEnhance }) {
  const [copied, setCopied] = useState(false);
  const [enhancedPrompt, setEnhancedPrompt] = useState(null);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [generatedImage, setGeneratedImage] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleEnhance = async () => {
    setIsEnhancing(true);
    try {
      const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/enhance-prompt`, {
        prompt: prompt,
        style: 'photorealistic'
      });
      setEnhancedPrompt(response.data.enhanced);
    } catch (error) {
      console.error('Enhancement failed:', error);
    }
    setIsEnhancing(false);
  };

  const generateImage = async () => {
    setIsGenerating(true);
    try {
      const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/generate-image`, {
        prompt: enhancedPrompt || prompt,
        width: 1024,
        height: 1024
      });
      setGeneratedImage(response.data.imageUrl);
    } catch (error) {
      console.error('Generation failed:', error);
    }
    setIsGenerating(false);
  };

  const displayPrompt = enhancedPrompt || prompt;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-3xl mx-auto mt-8 space-y-6"
    >
      {/* Main Prompt Card */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Wand2 className="h-5 w-5 text-purple-500" />
            Generated Prompt
          </h3>
          <div className="flex gap-2">
            <button
              onClick={() => copyToClipboard(displayPrompt)}
              className="p-2 hover:bg-gray-800 rounded-lg transition-colors group relative"
              title="Copy to clipboard"
            >
              {copied ? (
                <Check className="h-5 w-5 text-green-500" />
              ) : (
                <Copy className="h-5 w-5 text-gray-400" />
              )}
            </button>
            <button
              onClick={handleEnhance}
              disabled={isEnhancing}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
            >
              {isEnhancing ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Enhancing...
                </>
              ) : (
                <>
                  <Wand2 className="h-4 w-4" />
                  Enhance
                </>
              )}
            </button>
          </div>
        </div>

        <div className="relative">
          <textarea
            value={displayPrompt}
            onChange={(e) => enhancedPrompt ? setEnhancedPrompt(e.target.value) : null}
            className="w-full h-32 bg-gray-950 border border-gray-800 rounded-lg p-4 text-gray-300 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            readOnly={!enhancedPrompt}
          />
          <div className="absolute bottom-2 right-2 text-xs text-gray-500">
            {displayPrompt.length} characters
          </div>
        </div>

        {enhancedPrompt && (
          <div className="mt-4 p-3 bg-purple-500/10 border border-purple-500/20 rounded-lg">
            <p className="text-sm text-purple-400 font-medium mb-1">✨ Enhanced Version</p>
            <p className="text-xs text-gray-400">AI has added details for better results in Midjourney, Stable Diffusion, or DALL-E</p>
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {['Midjourney', 'Stable Diffusion', 'DALL-E 3', 'Leonardo AI'].map((platform) => (
            <span key={platform} className="px-3 py-1 bg-gray-800 rounded-full text-xs text-gray-400 border border-gray-700">
              {platform} Compatible
            </span>
          ))}
        </div>
      </div>

      {/* Generate Image Button */}
      <div className="flex justify-center">
        <button
          onClick={generateImage}
          disabled={isGenerating}
          className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 rounded-xl text-lg font-semibold shadow-lg shadow-blue-500/25 transition-all flex items-center gap-3"
        >
          {isGenerating ? (
            <>
              <RefreshCw className="h-5 w-5 animate-spin" />
              Generating Image...
            </>
          ) : (
            <>
              <ImageIcon className="h-5 w-5" />
              Generate Image from Prompt
            </>
          )}
        </button>
      </div>

      {/* Generated Image Result */}
      {generatedImage && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden"
        >
          <div className="p-4 border-b border-gray-800 flex justify-between items-center">
            <h4 className="font-semibold text-white">Generated Result</h4>
            <a
              href={generatedImage}
              download
              className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Download className="h-5 w-5 text-gray-400" />
            </a>
          </div>
          <img
            src={generatedImage}
            alt="Generated from prompt"
            className="w-full h-auto max-h-[600px] object-contain bg-gray-950"
          />
        </motion.div>
      )}

      {/* Metadata */}
      {metadata && (
        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="bg-gray-900/50 border border-gray-800 rounded-lg p-3">
            <p className="text-xs text-gray-500 uppercase">File Size</p>
            <p className="text-sm font-medium text-gray-300">{(metadata.size / 1024).toFixed(1)} KB</p>
          </div>
          <div className="bg-gray-900/50 border border-gray-800 rounded-lg p-3">
            <p className="text-xs text-gray-500 uppercase">Format</p>
            <p className="text-sm font-medium text-gray-300">{metadata.mimeType?.split('/')[1]?.toUpperCase()}</p>
          </div>
          <div className="bg-gray-900/50 border border-gray-800 rounded-lg p-3">
            <p className="text-xs text-gray-500 uppercase">Analysis</p>
            <p className="text-sm font-medium text-green-400">Complete</p>
          </div>
        </div>
      )}
    </motion.div>
  );
}