import type { TranslationKeys } from '../types';

export const ja: TranslationKeys = {
  common: {
    save: '保存',
    cancel: 'キャンセル',
    delete: '削除',
    edit: '編集',
    loading: '読み込み中...',
    error: 'エラー',
    success: '成功',
  },
  header: {
    title: '議事録作成練習',
    settings: '設定',
    newSession: '新しいセッション',
    language: '言語',
  },
  settings: {
    title: '設定',
    apiConfigurations: 'API設定',
    addConfiguration: '設定を追加',
    provider: 'プロバイダー',
    model: 'モデル',
    apiKey: 'APIキー',
    name: '名前',
  },
  meeting: {
    title: '会議セッション',
    generate: 'コンテンツ生成',
    play: '再生',
    showText: 'テキストを表示',
    hideText: 'テキストを非表示',
    evaluate: 'セッションを評価',
    speaker: '発言者',
    voice: '音声',
  },
  evaluation: {
    title: 'セッション評価',
    rating: '評価',
    comment: 'コメント',
    strengths: '良い点',
    improvements: '改善点',
    overall: '総合評価',
  },
};
