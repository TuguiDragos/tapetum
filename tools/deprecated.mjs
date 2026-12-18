export const KEPT_DEPRECATED = [
  { key: 'chat.voiceSpeakingGlow', replacement: 'chat.voiceListeningGlow',
    why: 'deprecated in VS Code 1.144, which paints the speaking state of Voice Mode with chat.voiceListeningGlow; kept while an editor Tapetum is checked on still uses it, as tools/fork-check.mjs reports, VSCodium 1.143, Positron 2026.12.0 on VS Code 1.143 and Devin 3.17.22 on VS Code 1.141.2 in December 2026' },
];
