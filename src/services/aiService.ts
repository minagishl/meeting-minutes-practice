import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { GoogleGenAI } from '@google/genai';
import type {
  ApiConfiguration,
  AiGenerationRequest,
  AiGenerationResponse,
} from '../types';

export class AiServiceError extends Error {
  public code?: string;
  public status?: number;

  constructor(message: string, code?: string, status?: number) {
    super(message);
    this.name = 'AiServiceError';
    this.code = code;
    this.status = status;
  }
}

// Remove response interfaces as we'll use SDK types

export class AiService {
  private async callOpenAI(
    config: ApiConfiguration,
    prompt: string,
    availableVoices: string[]
  ): Promise<AiGenerationResponse> {
    const systemPrompt = `You are a meeting content generator for practice purposes. Generate realistic meeting content based on the user's prompt.

Available voices: ${availableVoices.join(', ')}

IMPORTANT: You MUST respond with valid JSON in this exact format:
{
  "speechContent": "The actual speech or discussion content",
  "speaker": "Name of the speaker",
  "voice": "One of the available voices from the list above"
}

Make the content realistic and appropriate for meeting minutes practice. The speech should be substantial enough to practice note-taking.`;

    const openai = new OpenAI({
      apiKey: config.apiKey,
      dangerouslyAllowBrowser: true,
    });

    try {
      const completion = await openai.chat.completions.create({
        model: config.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt },
        ],
        temperature: 0.8,
        max_tokens: config.maxTokens || 2000,
      });

      const content = completion.choices[0]?.message?.content;

      if (!content) {
        throw new AiServiceError(
          'No content received from OpenAI',
          'NO_CONTENT'
        );
      }

      return JSON.parse(content) as AiGenerationResponse;
    } catch (error) {
      if (error instanceof OpenAI.APIError) {
        throw new AiServiceError(
          `OpenAI API error: ${error.message}`,
          'API_ERROR',
          error.status
        );
      }
      if (error instanceof SyntaxError) {
        throw new AiServiceError(
          'Invalid JSON response from AI',
          'INVALID_JSON'
        );
      }
      throw new AiServiceError(
        `OpenAI error: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`,
        'UNKNOWN_ERROR'
      );
    }
  }

  private async callAnthropic(
    config: ApiConfiguration,
    prompt: string,
    availableVoices: string[]
  ): Promise<AiGenerationResponse> {
    const systemPrompt = `You are a meeting content generator for practice purposes. Generate realistic meeting content based on the user's prompt.

Available voices: ${availableVoices.join(', ')}

IMPORTANT: You MUST respond with valid JSON in this exact format:
{
  "speechContent": "The actual speech or discussion content",
  "speaker": "Name of the speaker",
  "voice": "One of the available voices from the list above"
}

Make the content realistic and appropriate for meeting minutes practice. The speech should be substantial enough to practice note-taking.`;

    const anthropic = new Anthropic({
      apiKey: config.apiKey,
    });

    try {
      const message = await anthropic.messages.create({
        model: config.model,
        max_tokens: config.maxTokens || 2000,
        system: systemPrompt,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.8,
      });

      const textBlock = message.content.find(
        (block): block is Anthropic.Messages.TextBlock => block.type === 'text'
      );

      if (!textBlock) {
        throw new AiServiceError(
          'No text content received from Anthropic',
          'NO_CONTENT'
        );
      }

      return JSON.parse(textBlock.text) as AiGenerationResponse;
    } catch (error) {
      if (error instanceof Anthropic.APIError) {
        throw new AiServiceError(
          `Anthropic API error: ${error.message}`,
          'API_ERROR',
          error.status
        );
      }
      if (error instanceof SyntaxError) {
        throw new AiServiceError(
          'Invalid JSON response from AI',
          'INVALID_JSON'
        );
      }
      throw new AiServiceError(
        `Anthropic error: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`,
        'UNKNOWN_ERROR'
      );
    }
  }

  private async callGemini(
    config: ApiConfiguration,
    prompt: string,
    availableVoices: string[]
  ): Promise<AiGenerationResponse> {
    const systemPrompt = `You are a meeting content generator for practice purposes. Generate realistic meeting content based on the user's prompt.

Available voices: ${availableVoices.join(', ')}

Generate realistic meeting content with:
- speechContent: The actual speech or discussion content (substantial enough for note-taking practice)
- speaker: A realistic name for the speaker
- voice: Select one of the available voices from the list above

Make the content realistic and appropriate for meeting minutes practice.`;

    const ai = new GoogleGenAI({
      apiKey: config.apiKey,
    });

    try {
      const response = await ai.models.generateContent({
        model: config.model,
        contents: `${systemPrompt}\n\nUser request: ${prompt}`,
        config: {
          temperature: 0.8,
          maxOutputTokens: config.maxTokens || 2000,
          responseSchema: {
            type: 'object',
            properties: {
              speechContent: {
                type: 'string',
                description: 'The actual speech or discussion content',
              },
              speaker: {
                type: 'string',
                description: 'Name of the speaker',
              },
              voice: {
                type: 'string',
                description: 'One of the available voices from the list',
              },
            },
            required: ['speechContent', 'speaker', 'voice'],
          },
        },
      });

      const content = response.text;

      if (!content) {
        throw new AiServiceError(
          'No content received from Google Gemini',
          'NO_CONTENT'
        );
      }

      // Check if response was truncated
      if (response.candidates?.[0]?.finishReason === 'MAX_TOKENS') {
        throw new AiServiceError(
          'Response was truncated due to token limit. Please increase maxOutputTokens.',
          'MAX_TOKENS_EXCEEDED'
        );
      }

      // With responseSchema, the response should already be structured JSON
      try {
        return JSON.parse(content) as AiGenerationResponse;
      } catch {
        // If JSON parsing fails, try to use the response directly
        // as it might already be a structured object when using responseSchema
        if (typeof content === 'object') {
          return content as AiGenerationResponse;
        }
        throw new AiServiceError(
          'Invalid JSON response from AI',
          'INVALID_JSON'
        );
      }
    } catch (error: any) {
      if (error?.status) {
        throw new AiServiceError(
          `Google Gemini API error: ${error.message || error}`,
          'API_ERROR',
          error.status
        );
      }
      if (error instanceof SyntaxError) {
        throw new AiServiceError(
          'Invalid JSON response from AI',
          'INVALID_JSON'
        );
      }
      throw new AiServiceError(
        `Google Gemini error: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`,
        'UNKNOWN_ERROR'
      );
    }
  }

  private async callCustomProvider(
    _config: ApiConfiguration,
    _prompt: string,
    _availableVoices: string[]
  ): Promise<AiGenerationResponse> {
    throw new AiServiceError(
      'Custom provider implementation not yet available',
      'NOT_IMPLEMENTED'
    );
  }

  async generateContent(
    request: AiGenerationRequest
  ): Promise<AiGenerationResponse> {
    const { apiConfig, prompt, availableVoices } = request;

    if (!apiConfig.apiKey) {
      throw new AiServiceError('API key is required', 'NO_API_KEY');
    }

    if (availableVoices.length === 0) {
      throw new AiServiceError('No voices available', 'NO_VOICES');
    }

    try {
      switch (apiConfig.provider.id) {
        case 'openai':
          return await this.callOpenAI(apiConfig, prompt, availableVoices);
        case 'anthropic':
          return await this.callAnthropic(apiConfig, prompt, availableVoices);
        case 'google':
          return await this.callGemini(apiConfig, prompt, availableVoices);
        case 'custom':
          return await this.callCustomProvider(
            apiConfig,
            prompt,
            availableVoices
          );
        default:
          throw new AiServiceError(
            `Unsupported provider: ${apiConfig.provider.id}`,
            'UNSUPPORTED_PROVIDER'
          );
      }
    } catch (error) {
      if (error instanceof AiServiceError) {
        throw error;
      }

      // Handle network errors and other unexpected errors
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new AiServiceError(
          'Network error: Please check your internet connection',
          'NETWORK_ERROR'
        );
      }

      throw new AiServiceError(
        `Unexpected error: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`,
        'UNKNOWN_ERROR'
      );
    }
  }

  async evaluateSession(
    config: ApiConfiguration,
    meetingContents: string,
    meetingMinutes: string
  ): Promise<{
    rating: number;
    comment: string;
    strengths: string[];
    improvements: string[];
    overall: string;
  }> {
    const systemPrompt = `You are an expert meeting facilitator and documentation specialist. Evaluate the quality of meeting minutes based on the actual meeting content.

Compare the meeting content with the minutes and provide:
1. A rating from 1-5 (5 being excellent)
2. Specific strengths and areas for improvement
3. An overall assessment

IMPORTANT: Respond with valid JSON in this exact format:
{
  "rating": 4,
  "comment": "Brief summary of the evaluation",
  "strengths": ["Strength 1", "Strength 2"],
  "improvements": ["Improvement 1", "Improvement 2"],
  "overall": "Detailed overall assessment"
}`;

    const prompt = `Meeting Content:
${meetingContents}

Meeting Minutes:
${meetingMinutes}

Please evaluate the quality of these meeting minutes.`;

    try {
      let content = '';

      if (config.provider.id === 'openai') {
        const openai = new OpenAI({
          apiKey: config.apiKey,
          dangerouslyAllowBrowser: true,
        });

        const completion = await openai.chat.completions.create({
          model: config.model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: prompt },
          ],
          temperature: 0.7,
          max_tokens: config.maxTokens || 2000,
        });

        content = completion.choices[0]?.message?.content || '';
      } else if (config.provider.id === 'anthropic') {
        const anthropic = new Anthropic({
          apiKey: config.apiKey,
        });

        const message = await anthropic.messages.create({
          model: config.model,
          max_tokens: config.maxTokens || 2000,
          system: systemPrompt,
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.7,
        });

        const textBlock = message.content.find(
          (block): block is Anthropic.Messages.TextBlock =>
            block.type === 'text'
        );

        content = textBlock?.text || '';
      } else if (config.provider.id === 'google') {
        const ai = new GoogleGenAI({
          apiKey: config.apiKey,
        });

        const response = await ai.models.generateContent({
          model: config.model,
          contents: `${systemPrompt}\n\n${prompt}`,
          config: {
            temperature: 0.7,
            maxOutputTokens: config.maxTokens || 2000,
            responseSchema: {
              type: 'object',
              properties: {
                rating: {
                  type: 'integer',
                  description: 'Rating from 1-5 (5 being excellent)',
                  minimum: 1,
                  maximum: 5,
                },
                comment: {
                  type: 'string',
                  description: 'Brief summary of the evaluation',
                },
                strengths: {
                  type: 'array',
                  items: {
                    type: 'string',
                  },
                  description: 'Array of strengths identified in the minutes',
                },
                improvements: {
                  type: 'array',
                  items: {
                    type: 'string',
                  },
                  description: 'Array of areas for improvement',
                },
                overall: {
                  type: 'string',
                  description: 'Detailed overall assessment',
                },
              },
              required: [
                'rating',
                'comment',
                'strengths',
                'improvements',
                'overall',
              ],
            },
          },
        });

        content = response.text || '';

        // Check if response was truncated
        if (response.candidates?.[0]?.finishReason === 'MAX_TOKENS') {
          throw new AiServiceError(
            'Evaluation response was truncated due to token limit.',
            'MAX_TOKENS_EXCEEDED'
          );
        }
      } else {
        throw new AiServiceError(
          `Provider ${config.provider.id} not supported for evaluation`,
          'UNSUPPORTED_PROVIDER'
        );
      }

      if (!content) {
        throw new AiServiceError('No content received from AI', 'NO_CONTENT');
      }

      // Handle structured response from Google Gemini with responseSchema
      if (config.provider.id === 'google') {
        try {
          return JSON.parse(content);
        } catch {
          // If JSON parsing fails, try to use the response directly
          // as it might already be a structured object when using responseSchema
          if (typeof content === 'object') {
            return content;
          }
          throw new AiServiceError(
            'Invalid JSON response from AI',
            'INVALID_JSON'
          );
        }
      }

      return JSON.parse(content);
    } catch (error) {
      if (error instanceof AiServiceError) {
        throw error;
      }
      throw new AiServiceError(
        `Evaluation failed: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`,
        'EVALUATION_ERROR'
      );
    }
  }
}

export const aiService = new AiService();
