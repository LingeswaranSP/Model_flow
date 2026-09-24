import React from 'react';
import {
  HelpCircle,
  PenTool,
  BarChart2,
  Code,
  Lightbulb,
  Search,
} from 'lucide-react';
import { SuggestionCard } from './SuggestionCard';

interface WelcomeScreenProps {
  onSelectSuggestion: (prompt: string) => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onSelectSuggestion }) => {
  const suggestions = [
    {
      title: 'Explain something',
      subtitle: 'Break down complex concepts simply',
      prompt: 'Explain how neural network backpropagation works in simple terms with an analogy.',
      icon: <HelpCircle className="w-4 h-4" />,
    },
    {
      title: 'Write something',
      subtitle: 'Draft clear emails, memos, or docs',
      prompt: 'Write a concise launch announcement email for a new AI routing feature.',
      icon: <PenTool className="w-4 h-4" />,
    },
    {
      title: 'Analyze data',
      subtitle: 'Find patterns, anomalies, and insights',
      prompt: 'Analyze this sample dataset, identify anomalies, explain causes, and provide recommendations.',
      icon: <BarChart2 className="w-4 h-4" />,
    },
    {
      title: 'Help me code',
      subtitle: 'Debug, refactor, or build functions',
      prompt: 'Write a TypeScript function to deduplicate an array of objects by a key with type safety.',
      icon: <Code className="w-4 h-4" />,
    },
    {
      title: 'Brainstorm ideas',
      subtitle: 'Generate creative strategies and plans',
      prompt: 'Brainstorm 5 innovative startup features for an AI orchestration layer.',
      icon: <Lightbulb className="w-4 h-4" />,
    },
    {
      title: 'Research a topic',
      subtitle: 'Compare technologies, models, or methods',
      prompt: 'Compare the performance, context window, and trade-offs of Llama 3.3 70B and Gemini 2.0 Flash.',
      icon: <Search className="w-4 h-4" />,
    },
  ];

  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center max-w-[820px] mx-auto px-4 py-8 animate-in fade-in duration-200">
      {/* Centered Welcome Section */}
      <div className="mb-8">
        <h1 className="heading-welcome text-[var(--text-primary)] mb-3">
          How can I help?
        </h1>
        <p className="text-[15px] text-[var(--text-secondary)] max-w-md mx-auto leading-relaxed">
          Ask a question, explore an idea, or start building something.
        </p>
      </div>

      {/* Suggestion Cards Grid (displayed below the composer in the welcome layout or right here) */}
      <div className="w-full max-w-[760px] grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        {suggestions.map((item, idx) => (
          <SuggestionCard
            key={idx}
            title={item.title}
            subtitle={item.subtitle}
            icon={item.icon}
            prompt={item.prompt}
            onClick={onSelectSuggestion}
          />
        ))}
      </div>
    </div>
  );
};
