// TypeScript type definitions for SpeechRecognition API
interface SpeechRecognitionEvent extends Event {
  results: {
    0: {
      0: { transcript: string };
    };
  };
}
interface Window {
  webkitSpeechRecognition: unknown;
  SpeechRecognition: unknown;
}