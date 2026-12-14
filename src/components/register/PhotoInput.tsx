import { useState } from 'react';
import { Image as ImageIcon, Send, AlertCircle } from 'lucide-react';
import { Card } from '../ui/Card';
import { Textarea } from '../ui/Input';
import { Button } from '../ui/Button';
import { geminiService } from '../../services/geminiService';

interface PhotoInputProps {
  onAnalysis: (analysis: any) => void;
}

export default function PhotoInput({ onAnalysis }: PhotoInputProps) {
  const [file, setFile] = useState<File | null>(null);
  const [context, setContext] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] || null;
    setFile(f);
    setError(null);
  };

  const analyze = async () => {
    if (!file) return setError('Selecciona o toma una foto primero.');
    if (!geminiService['apiKey']) return setError('Configura tu API Key de Gemini en Ajustes.');
    setLoading(true);
    setError(null);
    try {
      const base64 = await fileToBase64(file);
      const analysis = await geminiService.analyzeImage(base64, file.type, context);
      onAnalysis(analysis);
    } catch (e: any) {
      setError(e.message || 'No se pudo analizar la imagen.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <div className="space-y-3">
        <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl p-4 text-center hover:border-emerald-300 hover:bg-emerald-50 dark:bg-emerald-900/30 transition-colors cursor-pointer">
          <input
            type="file"
            accept="image/*"
            capture="environment"
            id="photo-input"
            className="hidden"
            onChange={handleFile}
          />
          <label className="flex flex-col items-center gap-2 text-slate-600 dark:text-slate-400 dark:text-slate-500 cursor-pointer" onClick={() => document.getElementById('photo-input')?.click()}>
            <ImageIcon className="w-8 h-8 text-slate-400 dark:text-slate-500" />
            <span className="text-sm font-medium">Tomar foto o subir imagen</span>
          </label>
        </div>
        <Textarea label="Indicaciones (opcional)" placeholder="Ej: completo italiano en marraqueta, sin tomate, palta extra" value={context} onChange={(e) => setContext(e.target.value)} rows={2} />
        {error && <div className="flex items-center gap-2 text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 rounded-lg p-2"><AlertCircle className="w-4 h-4" /><span>{error}</span></div>}
        <Button variant="emerald" fullWidth disabled={loading || !file} onClick={analyze}>
          {loading ? 'Analizando con IA...' : <><Send className="w-4 h-4 mr-2" /> Analizar con IA</>}
        </Button>
        <p className="text-xs text-slate-400 dark:text-slate-500">Requiere API Key de Gemini configurada en Ajustes.</p>
      </div>
    </Card>
  );
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = reject;
  });
}
