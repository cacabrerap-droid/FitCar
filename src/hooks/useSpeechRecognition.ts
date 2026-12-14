import { useCallback, useRef, useState } from 'react';

export interface SpeechState {
  listening: boolean;
  transcript: string;
  final: string;
  error: string | null;
}

export function useSpeechRecognition(lang = 'es-CL') {
  const [state, setState] = useState<SpeechState>({
    listening: false,
    transcript: '',
    final: '',
    error: null,
  });
  const recognitionRef = useRef<any>(null);

  const start = useCallback(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setState((s) => ({ ...s, error: 'Tu navegador no soporta reconocimiento de voz.' }));
      return;
    }
    const rec = new SpeechRecognition();
    rec.lang = lang;
    rec.continuous = false;
    rec.interimResults = true;
    recognitionRef.current = rec;

    rec.onstart = () =>
      setState({ listening: true, transcript: '', final: '', error: null });
    rec.onresult = (event: any) => {
      let transcript = '';
      let final = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript;
        if (event.results[i].isFinal) final += t;
        else transcript += t;
      }
      setState((s) => ({ ...s, transcript, final: s.final || final }));
    };
    rec.onend = () => setState((s) => ({ ...s, listening: false }));
    rec.onerror = (event: any) =>
      setState((s) => ({ ...s, listening: false, error: event.error || 'Error de voz' }));

    rec.start();
  }, [lang]);

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
    setState((s) => ({ ...s, listening: false }));
  }, []);

  const reset = useCallback(() => {
    setState({ listening: false, transcript: '', final: '', error: null });
  }, []);

  return { ...state, start, stop, reset, supported: !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition) };
}
