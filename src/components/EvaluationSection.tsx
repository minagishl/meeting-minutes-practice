import { useState } from 'preact/hooks';
import {
  Star,
  FileText,
  MessageCircle,
  CheckCircle,
  AlertCircle,
} from 'lucide-preact';
import { useApp } from '../context/AppContext';
import { aiService, AiServiceError } from '../services/aiService';
import { i18n } from '../i18n';
import type { EvaluationResponse, MeetingContent } from '../types';
import { clsx } from 'clsx';

interface EvaluationSectionProps {
  meetingContents: MeetingContent[];
}

export function EvaluationSection({ meetingContents }: EvaluationSectionProps) {
  const { apiConfigurations, updateCurrentSession, currentSession } = useApp();

  const [meetingMinutes, setMeetingMinutes] = useState('');
  const [selectedConfig, setSelectedConfig] = useState<string>('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState<EvaluationResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleEvaluate = async () => {
    if (!meetingMinutes.trim()) {
      setError('Please write your meeting minutes before evaluation');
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

    if (meetingContents.length === 0) {
      setError('No meeting content available for evaluation');
      return;
    }

    setIsEvaluating(true);
    setError(null);

    try {
      // Combine all meeting contents into a single string
      const meetingContent = meetingContents
        .map((content) => `${content.speaker}: ${content.speechContent}`)
        .join('\n\n');

      const evaluationResponse = await aiService.evaluateSession(
        config,
        meetingContent,
        meetingMinutes
      );

      setEvaluation(evaluationResponse);

      // Update session status to evaluated
      if (currentSession) {
        updateCurrentSession({
          ...currentSession,
          status: 'evaluated',
          updatedAt: new Date(),
        });
      }
    } catch (error) {
      if (error instanceof AiServiceError) {
        setError(error.message);
      } else {
        setError('An unexpected error occurred during evaluation');
      }
    } finally {
      setIsEvaluating(false);
    }
  };

  const renderStarRating = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={clsx(
              'h-5 w-5',
              star <= rating
                ? 'fill-yellow-400 text-yellow-400'
                : 'text-gray-300'
            )}
          />
        ))}
        <span className="ml-2 text-sm font-medium text-gray-700">
          {rating}/5
        </span>
      </div>
    );
  };

  if (meetingContents.length === 0) {
    return (
      <div className="border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          {i18n.t('evaluation.title')}
        </h3>
        <div className="text-center py-8 text-gray-500">
          <FileText className="h-8 w-8 mx-auto mb-4 text-gray-400" />
          <p>Generate some meeting content first to enable evaluation.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="border border-gray-200 rounded-lg p-6">
      <h3 className="text-lg font-medium text-gray-900 mb-4">
        {i18n.t('evaluation.title')}
      </h3>

      {!evaluation && (
        <>
          {/* API Configuration Selection */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              API Configuration for Evaluation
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

          {/* Meeting Minutes Input */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your Meeting Minutes
            </label>
            <textarea
              value={meetingMinutes}
              onInput={(e) =>
                setMeetingMinutes((e.target as HTMLTextAreaElement).value)
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={8}
              placeholder="Write your meeting minutes here based on the content you've heard. This will be evaluated by AI to help you improve your note-taking skills..."
            />
            <p className="text-xs text-gray-500 mt-1">
              {meetingMinutes.length} characters
            </p>
          </div>

          {/* Error Display */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-4">
              <div className="flex items-start">
                <AlertCircle className="h-5 w-5 text-red-400 mt-0.5 mr-3" />
                <p className="text-sm text-red-800">{error}</p>
              </div>
            </div>
          )}

          {/* Evaluate Button */}
          <button
            onClick={handleEvaluate}
            disabled={isEvaluating || !selectedConfig || !meetingMinutes.trim()}
            className={clsx(
              'flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium',
              'transition-colors',
              isEvaluating || !selectedConfig || !meetingMinutes.trim()
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-green-600 text-white hover:bg-green-700'
            )}
          >
            <MessageCircle className="h-4 w-4" />
            {isEvaluating ? 'Evaluating...' : i18n.t('meeting.evaluate')}
          </button>
        </>
      )}

      {/* Evaluation Results */}
      {evaluation && (
        <div className="space-y-6">
          <div className="flex items-center gap-3 text-green-600">
            <CheckCircle className="h-6 w-6" />
            <span className="font-medium">Evaluation Complete!</span>
          </div>

          {/* Rating */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">
              {i18n.t('evaluation.rating')}
            </h4>
            {renderStarRating(evaluation.rating)}
          </div>

          {/* Comment */}
          {evaluation.comment && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">
                {i18n.t('evaluation.comment')}
              </h4>
              <p className="text-gray-800 bg-gray-50 p-3 rounded-md">
                {evaluation.comment}
              </p>
            </div>
          )}

          {/* Strengths */}
          {evaluation.strengths && evaluation.strengths.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">
                {i18n.t('evaluation.strengths')}
              </h4>
              <ul className="space-y-2">
                {evaluation.strengths.map((strength, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-800">{strength}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Areas for Improvement */}
          {evaluation.improvements && evaluation.improvements.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">
                {i18n.t('evaluation.improvements')}
              </h4>
              <ul className="space-y-2">
                {evaluation.improvements.map((improvement, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-800">{improvement}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Overall Assessment */}
          {evaluation.overall && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">
                {i18n.t('evaluation.overall')}
              </h4>
              <p className="text-gray-800 bg-blue-50 p-3 rounded-md border border-blue-200">
                {evaluation.overall}
              </p>
            </div>
          )}

          {/* Reset Button */}
          <div className="pt-4 border-t border-gray-200">
            <button
              onClick={() => {
                setEvaluation(null);
                setMeetingMinutes('');
                setSelectedConfig('');
                setError(null);
              }}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              Start New Evaluation
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
