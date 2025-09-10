import { useState } from 'preact/hooks';
import {
  Play,
  Pause,
  ChevronDown,
  ChevronUp,
  Wand2,
  MessageSquare,
} from 'lucide-preact';
import { useApp } from '../context/AppContext';
import { aiService, AiServiceError } from '../services/aiService';
import { i18n } from '../i18n';
import type { MeetingContent } from '../types';
import { clsx } from 'clsx';
import { EvaluationSection } from './EvaluationSection';

export function MeetingInterface() {
  const {
    currentSession,
    apiConfigurations,
    availableVoices,
    addContentToSession,
    toggleContentVisibility,
    audioPlayback,
    setAudioPlayback,
  } = useApp();

  const [prompt, setPrompt] = useState('');
  const [selectedConfig, setSelectedConfig] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!currentSession) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-medium text-gray-900 mb-4">
          Welcome to Meeting Minutes Practice
        </h2>
        <p className="text-gray-600 mb-6">
          Create a new session to start practicing your meeting minutes skills
          with AI assistance.
        </p>
        <p className="text-sm text-gray-500">
          {apiConfigurations.length > 0
            ? `You have ${apiConfigurations.length} API configuration(s) ready.`
            : 'Please add at least one API configuration in settings to get started.'}
        </p>
      </div>
    );
  }

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError('Please enter a prompt for content generation');
      return;
    }

    if (!selectedConfig) {
      setError('Please select an API configuration');
      return;
    }

    const config = apiConfigurations.find((c) => c.id === selectedConfig);
    if (!config) {
      setError('Selected API configuration not found');
      return;
    }

    if (availableVoices.length === 0) {
      setError('No voices available for speech synthesis');
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const response = await aiService.generateContent({
        prompt,
        apiConfig: config,
        availableVoices: availableVoices.map((v) => v.name),
      });

      const newContent: MeetingContent = {
        id: crypto.randomUUID(),
        speechContent: response.speechContent,
        speaker: response.speaker,
        voice: response.voice,
        timestamp: new Date(),
        isVisible: false,
      };

      addContentToSession(newContent);
      setPrompt('');
    } catch (error) {
      if (error instanceof AiServiceError) {
        setError(error.message);
      } else {
        setError('An unexpected error occurred while generating content');
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePlayAudio = (content: MeetingContent) => {
    if (audioPlayback?.contentId === content.id && audioPlayback.isPlaying) {
      // Pause current playback
      speechSynthesis.cancel();
      setAudioPlayback(null);
      return;
    }

    // Stop any existing playback
    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(content.speechContent);

    // Find the voice
    const voice = availableVoices.find((v) => v.name === content.voice);
    if (voice) {
      const synthVoice = speechSynthesis
        .getVoices()
        .find((v) => v.name === voice.name);
      if (synthVoice) {
        utterance.voice = synthVoice;
      }
    }

    utterance.rate = 0.9;
    utterance.pitch = 1;

    utterance.onstart = () => {
      setAudioPlayback({
        contentId: content.id,
        isPlaying: true,
        currentTime: 0,
        duration: 0,
      });
    };

    utterance.onend = () => {
      setAudioPlayback(null);
    };

    utterance.onerror = () => {
      setAudioPlayback(null);
      setError('Error playing audio');
    };

    speechSynthesis.speak(utterance);
  };

  return (
    <div className="space-y-6">
      {/* Content Generation Section */}
      <div className="border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          {i18n.t('meeting.generate')}
        </h3>

        {apiConfigurations.length === 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4 mb-4">
            <p className="text-sm text-yellow-800">
              Please add at least one API configuration in settings to generate
              content.
            </p>
          </div>
        )}

        {apiConfigurations.length > 0 && (
          <>
            {/* API Configuration Selection */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                API Configuration
              </label>
              <select
                value={selectedConfig}
                onChange={(e) =>
                  setSelectedConfig((e.target as HTMLSelectElement).value)
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select a configuration...</option>
                {apiConfigurations.map((config) => (
                  <option key={config.id} value={config.id}>
                    {config.name} ({config.provider.name} - {config.model})
                  </option>
                ))}
              </select>
            </div>

            {/* Prompt Input */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Content Prompt
              </label>
              <textarea
                value={prompt}
                onInput={(e) =>
                  setPrompt((e.target as HTMLTextAreaElement).value)
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
                placeholder="Describe what kind of meeting content you want to generate (e.g., 'Project status update discussion', 'Budget review meeting', 'Team brainstorming session')..."
              />
            </div>

            {/* Error Display */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-4">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            {/* Generate Button */}
            <button
              onClick={handleGenerate}
              disabled={isGenerating || !selectedConfig || !prompt.trim()}
              className={clsx(
                'flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium',
                'transition-colors',
                isGenerating || !selectedConfig || !prompt.trim()
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              )}
            >
              <Wand2 className="h-4 w-4" />
              {isGenerating ? 'Generating...' : i18n.t('meeting.generate')}
            </button>
          </>
        )}
      </div>

      {/* Meeting Content Display */}
      {currentSession.contents.length > 0 && (
        <div className="border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Meeting Content ({currentSession.contents.length})
          </h3>

          <div className="space-y-4">
            {currentSession.contents.map((content) => (
              <div
                key={content.id}
                className="border border-gray-100 rounded-lg p-4 bg-gray-50"
              >
                {/* Content Header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="h-4 w-4 text-gray-500" />
                      <span className="font-medium text-gray-900">
                        {content.speaker}
                      </span>
                    </div>
                    <span className="text-sm text-gray-500">
                      {content.voice}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {/* Play/Pause Button */}
                    <button
                      onClick={() => handlePlayAudio(content)}
                      className={clsx(
                        'p-2 rounded-md transition-colors',
                        audioPlayback?.contentId === content.id &&
                          audioPlayback.isPlaying
                          ? 'bg-red-100 text-red-600 hover:bg-red-200'
                          : 'bg-blue-100 text-blue-600 hover:bg-blue-200'
                      )}
                      title={i18n.t('meeting.play')}
                    >
                      {audioPlayback?.contentId === content.id &&
                      audioPlayback.isPlaying ? (
                        <Pause className="h-4 w-4" />
                      ) : (
                        <Play className="h-4 w-4" />
                      )}
                    </button>

                    {/* Toggle Text Visibility */}
                    <button
                      onClick={() => toggleContentVisibility(content.id)}
                      className="flex items-center gap-1 px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-100 transition-colors"
                    >
                      {content.isVisible ? (
                        <>
                          <ChevronUp className="h-4 w-4" />
                          {i18n.t('meeting.hideText')}
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-4 w-4" />
                          {i18n.t('meeting.showText')}
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Content Text (Accordion Style) */}
                {content.isVisible && (
                  <div className="mt-3 p-3 bg-white border border-gray-200 rounded-md">
                    <p className="text-gray-800 leading-relaxed">
                      {content.speechContent}
                    </p>
                  </div>
                )}

                {/* Timestamp */}
                <div className="mt-2 text-xs text-gray-500">
                  Generated: {new Date(content.timestamp).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {currentSession.contents.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <MessageSquare className="h-8 w-8 mx-auto mb-4 text-gray-400" />
          <p>No meeting content generated yet.</p>
          <p className="text-sm mt-2">
            Use the form above to generate your first piece of meeting content.
          </p>
        </div>
      )}

      {/* Evaluation Section */}
      <EvaluationSection meetingContents={currentSession.contents} />
    </div>
  );
}
