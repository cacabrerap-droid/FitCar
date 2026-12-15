import { useState, useEffect, useCallback } from 'react';
import { Mic, MicOff, Send } from 'lucide-react';
import { Card } from '../ui/Card';
import { Textarea } from '../ui/Input';
import { Button } from '../ui/Button';
import { geminiService } from '../../services/geminiService';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition';
import { cn } from '../ui/utils';

interface DictationInputProps {
  onAnalysis: (analysis: any) => void;
}

export default function DictationInput({ onAnalysis }: DictationInputProps) {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    listening,
    final,
    transcript,
    start,
    stop,
    reset,
    supported,
    error: speechError,
  } = useSpeechRecognition('es-CL');

  const displayText = final || transcript || text;

  const analyze = useCallback(async () => {
    const input = displayText.trim();
    if (!input) return setError('Escribe o dicta una comida primero.');
    if (!geminiService['apiKey']) return setError('Configura tu API Key de Gemini en Ajustes.');

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const analysis = await geminiService.analyzeText(input);
      setSuccess(true);
      setText('');
      reset();
      onAnalysis(analysis);
    } catch (e: any) {
      setError(e.message || 'No se pudo procesar el texto.');
    } finally {
      setLoading(false);
    }
  }, [displayText, onAnalysis, reset]);

  const toggleListening = useCallback(() => {
    if (listening) {
      stop();
    } else {
      reset();
      setText('');
      start();
    }
  }, [listening, start, stop, reset]);

  useEffect(() => {
    if (final && !listening) {
      setText(final);
    }
  }, [final, listening]);

  if (!supported) {
    return (
      <Card variant="outlined" padding="lg" radius="3xl" className="border-border/50">
        <div className="flex items-center gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 mb-4">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          <div>
            <p className="font-medium text-amber-400">Reconocimiento de voz no disponible</p>
            <p className="text-sm text-amber-500 mt-0.5">Tu navegador no soporta la API de voz. Usa el modo texto abajo.</p>
          </div>
        </div>
        <Textarea
          label="Escribe tu comida"
          placeholder="Ej: 3 huevos revueltos con una marraqueta y café con leche"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
        />
        <Button
          variant="emerald"
          size="lg"
          fullWidth
          loading={loading}
          onClick={analyze}
        >
          {loading ? 'Procesando...' : (
            <>
              <Send className="w-5 h-5" /> Analizar con IA
            </>
          )}
        </Button>
      </Card>
    );
  }

  return (
    <Card variant="outlined" padding="lg" radius="3xl" className="border-border/50">
      <div className="space-y-4">
        <div className="relative">
          <div className="flex flex-col items-center gap-4">
            <button
              type="button"
              onClick={toggleListening}
              disabled={loading}
              className={cn(
                'w-24 h-24 rounded-full flex items-center justify-center shadow-emerald-glow transition-all duration-200 active:scale-[0.92]',
                listening
                  ? 'bg-gradient-carbs animate-pulse'
                  : 'gradient-emerald'
              )}
              aria-label={listening ? 'Detener dictado' : 'Iniciar dictado'}
            >
              {listening ? (
                <MicOff className="w-10 h-10 text-white" />
              ) : (
                <Mic className="w-10 h-10 text-white" />
              )}
            </button>

            <div className="text-center">
              <p className={cn(
                'font-medium text-lg transition-colors',
                listening ? 'text-orange-400' : 'text-white'
              )}>
                {listening ? 'Escuchando...' : 'Toca para dictar'}
              </p>
              <p className="text-sm text-gray-400 mt-1">
                {listening
                  ? 'Habla naturalmente en español'
                  : 'Se transcribe en tiempo real'}
              </p>
            </div>
          </div>

          {listening && (
            <div className="absolute inset-0 rounded-full bg-gradient-carbs/30 animate-pulse" aria-hidden="true" />
          )}
        </div>

        <div className="relative">
          <Textarea
            label={final ? 'Texto reconocido' : 'Dictado / Texto rápido'}
            placeholder={final ? 'Texto reconocido (editable)' : 'Ej: 3 huevos revueltos con una marraqueta y café con leche'}
            value={displayText || text}
            onChange={(e) => setText(e.target.value)}
            rows={final ? 4 : 3}
            disabled={loading}
          />

          {speechError && (
            <div className="absolute bottom-full left-0 right-0 mb-2 p-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-1">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
              <span>{speechError}</span>
            </div>
          )}
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm animate-scale-in">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
            <span>¡Análisis completado! Revisa los resultados.</span>
          </div>
        )}

        <Button
          variant="emerald"
          size="lg"
          fullWidth
          loading={loading}
          disabled={loading || !displayText.trim()}
          onClick={analyze}
        >
          {loading ? 'Procesando...' : (
            <>
              <Send className="w-5 h-5" /> Analizar con IA
            </>
          )}
        </Button>

        <p className="text-center text-xs text-gray-400">
          Habla en español (es-CL). Requiere API Key de Gemini en Ajustes.
        </p>
      </div>
    </Card>
  );
}