import { useState } from 'react';
import { Mic, MicOff, Send, AlertCircle } from 'lucide-react';
import { Card } from '../ui/Card';
import { Textarea } from '../ui/Input';
import { Button } from '../ui/Button';
import { geminiService } from '../../services/geminiService';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition';

interface DictationInputProps {
  onAnalysis: (analysis: any) => void;
}

export default function DictationInput({ onAnalysis }: DictationInputProps) {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { listening, final, start, stop, reset, supported, error: speechError } = useSpeechRecognition('es-CL');

  const analyze = async () => {
    const input = (final || text).trim();
    if (!input) return setError('Escribe o dicta una comida primero.');
    if (!geminiService['apiKey']) return setError('Configura tu API Key de Gemini en Ajustes.');
    setLoading(true);
    setError(null);
    try {
      const analysis = await geminiService.analyzeText(input);
      onAnalysis(analysis);
      reset();
      setText('');
    } catch (e: any) {
      setError(e.message || 'No se pudo procesar el texto.');
    } finally {
      setLoading(false);
    }
  };

  if (!supported) {
    return (
      <Card>
        <div className="flex items-center gap-2 p-3 bg-amber-50 dark:bg-amber-900/30 rounded-xl text-amber-700 text-sm">
          <AlertCircle className="w-4 h-4" />
          <span>Reconocimiento de voz no disponible en este navegador. Escribe tu comida abajo.</span>
        </div>
        <Textarea label="Escribe tu comida" placeholder="Ej: 3 huevos revueltos con una marraqueta y café con leche" value={text} onChange={(e) => setText(e.target.value)} rows={3} />
        <Button variant="emerald" fullWidth disabled={loading} onClick={analyze}>
          {loading ? 'Procesando...' : <><Send className="w-4 h-4 mr-2" /> Analizar con IA</>}
        </Button>
      </Card>
    );
  }

  return (
    <Card>
      <div className="space-y-3">
        <div className="relative">
          <Textarea label="Dictado / Texto rápido" placeholder="Ej: 3 huevos revueltos con una marraqueta y café con leche" value={text} onChange={(e) => setText(e.target.value)} rows={3} />
          <button
            type="button"
            onClick={() => (listening ? stop() : start())}
            className={`absolute right-3 top-3 w-10 h-10 rounded-full flex items-center justify-center transition-colors ${listening ? 'bg-red-100 text-red-600 dark:text-red-400' : 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100'}`}
            aria-label={listening ? 'Detener dictado' : 'Iniciar dictado'}
          >
            {listening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>
        </div>
        {speechError && <div className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 rounded-lg p-2">{speechError}</div>}
        <div className="text-xs text-slate-400 dark:text-slate-500">{final ? `Último: "${final}"` : ''}</div>
        {error && <div className="flex items-center gap-2 text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 rounded-lg p-2"><AlertCircle className="w-4 h-4" /><span>{error}</span></div>}
        <Button variant="emerald" fullWidth disabled={loading || !(text || final)} onClick={analyze}>
          {loading ? 'Procesando...' : <><Send className="w-4 h-4 mr-2" /> Analizar con IA</>}
        </Button>
        <p className="text-xs text-slate-400 dark:text-slate-500">Habla en español (es-CL). Requiere API Key de Gemini en Ajustes.</p>
      </div>
    </Card>
  );
}
