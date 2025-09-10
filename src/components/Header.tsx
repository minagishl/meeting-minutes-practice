import { Settings, FileText, Globe } from 'lucide-preact';
import { useApp } from '../context/AppContext';
import { i18n } from '../i18n';
import { clsx } from 'clsx';

interface HeaderProps {
  onSettingsClick: () => void;
}

export function Header({ onSettingsClick }: HeaderProps) {
  const { language, setLanguage, currentSession, createNewSession } = useApp();

  const handleLanguageToggle = () => {
    setLanguage(language === 'en' ? 'ja' : 'en');
  };

  return (
    <header className="border-b border-gray-200 bg-white px-6 py-3">
      <div className="mx-auto flex max-w-6xl items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <FileText className="h-6 w-6 text-blue-600" />
            <h1 className="text-xl font-medium text-gray-900">
              {i18n.t('header.title')}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Language Toggle */}
          <button
            onClick={handleLanguageToggle}
            className={clsx(
              'flex items-center gap-2 px-3 py-2 rounded-md text-sm',
              'hover:bg-gray-100 transition-colors border border-gray-200'
            )}
            title={i18n.t('header.language')}
          >
            <Globe className="h-4 w-4" />
            <span className="font-medium">{language.toUpperCase()}</span>
          </button>

          {/* New Session Button */}
          <button
            onClick={createNewSession}
            className={clsx(
              'px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium',
              'hover:bg-blue-700 transition-colors'
            )}
          >
            {i18n.t('header.newSession')}
          </button>

          {/* Settings Button */}
          <button
            onClick={onSettingsClick}
            className={clsx(
              'p-2 rounded-md hover:bg-gray-100 transition-colors',
              'border border-gray-200'
            )}
            title={i18n.t('header.settings')}
          >
            <Settings className="h-5 w-5 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Session Info Bar */}
      {currentSession && (
        <div className="mx-auto max-w-6xl mt-3 pt-3 border-t border-gray-100">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <div className="flex items-center gap-4">
              <span className="font-medium">{currentSession.title}</span>
              <span className="text-xs">
                {currentSession.contents.length} items
              </span>
            </div>
            <div className="text-xs">
              Last updated:{' '}
              {new Date(currentSession.updatedAt).toLocaleString()}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
