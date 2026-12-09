/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from 'react';

interface AICapabilitiesInfoProps {
  aiProvider: string;
}

const AICapabilitiesInfo: React.FC<AICapabilitiesInfoProps> = ({ aiProvider }) => {
  return (
    <div className="bg-background-secondary-default p-3 border border-border-button-default rounded-xl">
      <h4 className="text-sm font-semibold mb-2">AI Will:</h4>
      <ul className="text-xs text-text-secondary space-y-1">
        <li>• Rephrase content to make it unique</li>
        <li>• Reorganize thoughts for better flow</li>
        <li>• Assign content to user personas</li>
        <li>• Generate relevant categories and tags</li>
        <li>• Create natural discussion threading</li>
      </ul>
      {aiProvider === 'deepseek' && (
        <div className="mt-3 p-2 bg-accent-50 border border-accent-200 rounded">
          <p className="text-xs text-accent-800">
            <strong>DeepSeek R1 Distill Llama 70B:</strong> Free tier available via OpenRouter. 
            Get your API key at <span className="font-mono">openrouter.ai</span>
          </p>
        </div>
      )}
    </div>
  );
};

export default AICapabilitiesInfo;