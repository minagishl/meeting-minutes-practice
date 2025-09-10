import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { Header } from './Header';
import { SettingsModal } from './SettingsModal';
import { clsx } from 'clsx';

interface LayoutProps {
  children: ComponentChildren;
}

export function Layout({ children }: LayoutProps) {
  const [showSettings, setShowSettings] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onSettingsClick={() => setShowSettings(true)} />

      <main className="mx-auto max-w-5xl px-6 py-8">
        <div
          className={clsx(
            'bg-white rounded-lg shadow-sm border border-gray-200',
            'min-h-[80vh] p-8'
          )}
        >
          {children}
        </div>
      </main>

      {/* Settings Modal */}
      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
    </div>
  );
}
