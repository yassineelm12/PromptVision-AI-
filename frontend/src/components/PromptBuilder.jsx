'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2, Copy, Wand2 } from 'lucide-react';

const categories = [
  { id: 'subject', label: 'Subject', placeholder: 'e.g., cyberpunk warrior, floating castle' },
  { id: 'environment', label: 'Environment', placeholder: 'e.g., rainy Tokyo street, nebula clouds' },
  { id: 'lighting', label: 'Lighting', placeholder: 'e.g., volumetric lighting, golden hour' },
  { id: 'camera', label: 'Camera/Lens', placeholder: 'e.g., 85mm lens, shallow depth of field' },
  { id: 'style', label: 'Art Style', placeholder: 'e.g., octane render, oil painting' },
  { id: 'quality', label: 'Quality', placeholder: 'e.g., 8k, highly detailed, masterpiece' },
];

export default function PromptBuilder() {
  const [selections, setSelections] = useState({});
  const [customInputs, setCustomInputs] = useState({});
  const [builtPrompt, setBuiltPrompt] = useState('');

  const updateSelection = (category, value) => {
    setSelections(prev => ({ ...prev, [category]: value }));
  };

  const addCustomTag = (category) => {
    const value = customInputs[category];
    if (!value) return;
    
    const current = selections[category] || [];
    setSelections(prev => ({ 
      ...prev, 
      [category]: Array.isArray(current) ? [...current, value] : [value] 
    }));
    setCustomInputs(prev => ({ ...prev, [category]: '' }));
  };

  const removeTag = (category, index) => {
    const current = selections[category] || [];
    setSelections(prev => ({
      ...prev,
      [category]: current.filter((_, i) => i !== index)
    }));
  };

  const buildPrompt = () => {
    const parts = [];
    categories.forEach(cat => {
      const val = selections[cat.id];
      if (Array.isArray(val) && val.length > 0) {
        parts.push(val.join(', '));
      } else if (val && !Array.isArray(val)) {
        parts.push(val);
      }
    });
    setBuiltPrompt(parts.join(', '));
  };

  const copyPrompt = () => {
    navigator.clipboard.writeText(builtPrompt);
  };

  return (
    <div className="max-w-4xl mx-auto p-6" id="builder">
      <div className="mb-8 text-center">
        <h2 className="text-3xl font-bold mb-4 gradient-text">Visual Prompt Builder</h2>
        <p className="text-gray-400">Select elements to construct the perfect AI prompt</p>
      </div>

      <div className="grid gap-6 mb-8">
        {categories.map((cat) => (
          <div key={cat.id} className="bg-gray-900/50 border border-gray-800 rounded-xl p-4">
            <label className="block text-sm font-medium text-gray-300 mb-3">
              {cat.label}
            </label>
            
            <div className="flex flex-wrap gap-2 mb-3">
              {(selections[cat.id] || []).map((tag, idx) => (
                <span 
                  key={idx} 
                  className="inline-flex items-center gap-1 px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-sm border border-blue-500/30"
                >
                  {tag}
                  <button 
                    onClick={() => removeTag(cat.id, idx)}
                    className="hover:text-red-400"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder={cat.placeholder}
                value={customInputs[cat.id] || ''}
                onChange={(e) => setCustomInputs(prev => ({ ...prev, [cat.id]: e.target.value }))}
                onKeyPress={(e) => e.key === 'Enter' && addCustomTag(cat.id)}
                className="flex-1 bg-gray-950 border border-gray-800 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
              <button
                onClick={() => addCustomTag(cat.id)}
                className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-center mb-6">
        <button
          onClick={buildPrompt}
          className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-xl font-semibold shadow-lg shadow-purple-500/25 transition-all flex items-center gap-2"
        >
          <Wand2 className="h-5 w-5" />
          Build Prompt
        </button>
      </div>

      {builtPrompt && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-900 border border-gray-800 rounded-xl p-6"
        >
          <div className="flex justify-between items-start mb-4">
            <h3 className="font-semibold text-white">Your Custom Prompt</h3>
            <button
              onClick={copyPrompt}
              className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
            >
              <Copy className="h-5 w-5 text-gray-400" />
            </button>
          </div>
          <p className="text-gray-300 leading-relaxed">{builtPrompt}</p>
        </motion.div>
      )}
    </div>
  );
}