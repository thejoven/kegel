export const speak = (text: string) => {
  if (!('speechSynthesis' in window)) return;
  
  // Cancel any ongoing speech
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1.0;
  utterance.pitch = 1.0;
  utterance.volume = 0.8;
  
  // Try to find a decent voice
  const voices = window.speechSynthesis.getVoices();
  // Prefer a calm female voice if available (heuristic: usually higher index or specific names, but defaults are often okay)
  // We'll stick to default for reliability, but english is preferred if text is english
  const preferredVoice = voices.find(v => v.lang.startsWith('en')) || voices[0];
  if(preferredVoice) utterance.voice = preferredVoice;

  window.speechSynthesis.speak(utterance);
};
