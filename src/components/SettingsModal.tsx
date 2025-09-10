import { X, Plus, Edit, Trash2 } from 'lucide-preact';
import { useState } from 'preact/hooks';
import { useApp } from '../context/AppContext';
import { i18n } from '../i18n';
import type { ApiConfiguration, ApiProvider } from '../types';
import { predefinedProviders } from '../services/apiProviders';
import { clsx } from 'clsx';

interface SettingsModalProps {
  onClose: () => void;
}

interface ApiConfigFormData {
  id?: string;
  name: string;
  provider: ApiProvider;
  model: string;
  apiKey: string;
  maxTokens: number;
}

export function SettingsModal({ onClose }: SettingsModalProps) {
  const { apiConfigurations, addApiConfiguration, removeApiConfiguration } =
    useApp();
  const [showForm, setShowForm] = useState(false);
  const [editingConfig, setEditingConfig] = useState<ApiConfiguration | null>(
    null
  );
  const [formData, setFormData] = useState<ApiConfigFormData>({
    name: '',
    provider: predefinedProviders[0],
    model: predefinedProviders[0].supportedModels[0] || '',
    apiKey: '',
    maxTokens: 2000,
  });

  const handleAddNew = () => {
    setEditingConfig(null);
    setFormData({
      name: '',
      provider: predefinedProviders[0],
      model: predefinedProviders[0].supportedModels[0] || '',
      apiKey: '',
      maxTokens: 2000,
    });
    setShowForm(true);
  };

  const handleEdit = (config: ApiConfiguration) => {
    setEditingConfig(config);
    setFormData({
      id: config.id,
      name: config.name,
      provider: config.provider,
      model: config.model,
      apiKey: config.apiKey,
      maxTokens: config.maxTokens || 2000,
    });
    setShowForm(true);
  };

  const handleDelete = (configId: string) => {
    if (confirm('Are you sure you want to delete this configuration?')) {
      removeApiConfiguration(configId);
    }
  };

  const handleProviderChange = (providerId: string) => {
    const provider = predefinedProviders.find((p) => p.id === providerId);
    if (provider) {
      setFormData((prev) => ({
        ...prev,
        provider,
        model: provider.supportedModels[0] || '',
        // Keep existing maxTokens value when changing provider
      }));
    }
  };

  const handleSubmit = (e: Event) => {
    e.preventDefault();

    if (!formData.name || !formData.apiKey) {
      alert('Please fill in all required fields');
      return;
    }

    const config: ApiConfiguration = {
      id: formData.id || crypto.randomUUID(),
      name: formData.name,
      provider: formData.provider,
      model: formData.model,
      apiKey: formData.apiKey,
      maxTokens: formData.maxTokens,
      createdAt: editingConfig?.createdAt || new Date(),
      updatedAt: new Date(),
    };

    addApiConfiguration(config);
    setShowForm(false);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingConfig(null);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div
        className={clsx(
          'bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh]',
          'overflow-y-auto m-4'
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            {i18n.t('settings.title')}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-md transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {!showForm ? (
            <>
              {/* API Configurations List */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">
                    {i18n.t('settings.apiConfigurations')}
                  </h3>
                  <button
                    onClick={handleAddNew}
                    className={clsx(
                      'flex items-center gap-2 px-4 py-2',
                      'bg-blue-600 text-white rounded-md text-sm font-medium',
                      'hover:bg-blue-700 transition-colors'
                    )}
                  >
                    <Plus className="h-4 w-4" />
                    {i18n.t('settings.addConfiguration')}
                  </button>
                </div>

                {apiConfigurations.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <p>No API configurations yet.</p>
                    <p className="text-sm mt-2">
                      Add one to get started with AI features.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {apiConfigurations.map((config) => (
                      <div
                        key={config.id}
                        className="border border-gray-200 rounded-lg p-4 flex items-center justify-between"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h4 className="font-medium text-gray-900">
                              {config.name}
                            </h4>
                            <span className="text-sm text-gray-500">
                              {config.provider.name}
                            </span>
                          </div>
                          <div className="text-sm text-gray-600">
                            <span>Model: {config.model}</span>
                            <span className="ml-4">
                              API Key: ****{config.apiKey.slice(-4)}
                            </span>
                            <span className="ml-4">
                              Max Tokens: {config.maxTokens || 2000}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleEdit(config)}
                            className="p-2 hover:bg-gray-100 rounded-md transition-colors"
                            title="Edit"
                          >
                            <Edit className="h-4 w-4 text-gray-600" />
                          </button>
                          <button
                            onClick={() => handleDelete(config.id)}
                            className="p-2 hover:bg-red-50 rounded-md transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            /* Configuration Form */
            <form onSubmit={handleSubmit} className="space-y-6">
              <h3 className="text-lg font-medium text-gray-900">
                {editingConfig
                  ? 'Edit Configuration'
                  : i18n.t('settings.addConfiguration')}
              </h3>

              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {i18n.t('settings.name')} *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onInput={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      name: (e.target as HTMLInputElement).value,
                    }))
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="My API Configuration"
                  required
                />
              </div>

              {/* Provider */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {i18n.t('settings.provider')} *
                </label>
                <select
                  value={formData.provider.id}
                  onChange={(e) =>
                    handleProviderChange((e.target as HTMLSelectElement).value)
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {predefinedProviders.map((provider) => (
                    <option key={provider.id} value={provider.id}>
                      {provider.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Model */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {i18n.t('settings.model')} *
                </label>
                {formData.provider.supportedModels.length > 0 ? (
                  <select
                    value={formData.model}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        model: (e.target as HTMLSelectElement).value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {formData.provider.supportedModels.map((model) => (
                      <option key={model} value={model}>
                        {model}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={formData.model}
                    onInput={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        model: (e.target as HTMLInputElement).value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter model name"
                    required
                  />
                )}
              </div>

              {/* API Key */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {i18n.t('settings.apiKey')} *
                </label>
                <input
                  type="password"
                  value={formData.apiKey}
                  onInput={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      apiKey: (e.target as HTMLInputElement).value,
                    }))
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your API key"
                  required
                />
                {formData.provider.id === 'google' && (
                  <p className="text-xs text-blue-600 mt-1">
                    Get your free Gemini API key from{' '}
                    <a
                      href="https://aistudio.google.com/app/apikey"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-blue-800"
                    >
                      Google AI Studio
                    </a>
                  </p>
                )}
                {formData.provider.id === 'openai' && (
                  <p className="text-xs text-blue-600 mt-1">
                    Get your API key from{' '}
                    <a
                      href="https://platform.openai.com/api-keys"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-blue-800"
                    >
                      OpenAI Platform
                    </a>
                  </p>
                )}
                {formData.provider.id === 'anthropic' && (
                  <p className="text-xs text-blue-600 mt-1">
                    Get your API key from{' '}
                    <a
                      href="https://console.anthropic.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-blue-800"
                    >
                      Anthropic Console
                    </a>
                  </p>
                )}
              </div>

              {/* Max Tokens */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Max Tokens
                </label>
                <input
                  type="number"
                  min="100"
                  max="8000"
                  step="100"
                  value={formData.maxTokens}
                  onInput={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      maxTokens:
                        parseInt((e.target as HTMLInputElement).value) || 2000,
                    }))
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Maximum number of tokens to generate (100-8000). Higher values
                  allow for longer responses but cost more.
                </p>
              </div>

              {/* Form Actions */}
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                >
                  {i18n.t('common.cancel')}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  {i18n.t('common.save')}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
