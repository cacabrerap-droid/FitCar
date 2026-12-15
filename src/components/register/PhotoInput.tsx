import { useState, useRef, useCallback } from 'react';
import { Camera } from 'lucide-react';
import { Card } from '../ui/Card';
import { Textarea } from '../ui/Input';
import { Button } from '../ui/Button';
import { geminiService } from '../../services/geminiService';

interface PhotoInputProps {
  onAnalysis: (analysis: any) => void;
}

export default function PhotoInput({ onAnalysis }: PhotoInputProps) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [context, setContext] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] || null;
    if (f) {
      if (!f.type.startsWith('image/')) {
        setError('El archivo debe ser una imagen');
        return;
      }
      if (f.size > 10 * 1024 * 1024) {
        setError('La imagen no debe superar 10 MB');
        return;
      }
      setFile(f);
      setPreview(URL.createObjectURL(f));
      setError(null);
      setSuccess(false);
    }
  }, []);

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const removeImage = () => {
    setFile(null);
    setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const analyze = async () => {
    if (!file) return setError('Selecciona o toma una foto primero.');
    if (!geminiService['apiKey']) return setError('Configura tu API Key de Gemini en Ajustes.');

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const base64 = await fileToBase64(file);
      const analysis = await geminiService.analyzeImage(base64, file.type, context);
      setSuccess(true);
      onAnalysis(analysis);
    } catch (e: any) {
      setError(e.message || 'No se pudo analizar la imagen.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card variant="outlined" padding="lg" radius="3xl" className="border-border/50">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFileSelect}
      />

      <div className="space-y-4">
        <div className="relative">
          {preview ? (
            <div className="aspect-video rounded-2xl overflow-hidden border-2 border-gold/30 bg-surface relative">
              <img
                src={preview}
                alt="Vista previa"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={removeImage}
                className="absolute top-3 right-3 p-2 rounded-full bg-card/90 backdrop-blur text-red-400 hover:bg-red-500/10 active:scale-95 transition-all shadow-sm"
                aria-label="Eliminar imagen"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={triggerFileInput}
              className="w-full aspect-video rounded-2xl border-2 border-dashed border-border/50 bg-surface hover:border-gold/50 hover:bg-gold/5 transition-all flex flex-col items-center justify-center p-6 gap-3 cursor-pointer"
            >
              <div className="w-16 h-16 rounded-full bg-gold/20 flex items-center justify-center">
                <Camera className="w-8 h-8 text-gold" />
              </div>
              <div className="text-center">
                <p className="font-medium text-white">Tomar foto o seleccionar imagen</p>
                <p className="text-xs text-gray-400 mt-1">Toca para abrir la cámara o galería</p>
              </div>
            </button>
          )}

          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleFileSelect}
          />
        </div>

        <Textarea
          label="Contexto (opcional)"
          placeholder="Ej: completo italiano en marraqueta, sin tomate, palta extra"
          value={context}
          onChange={(e) => setContext(e.target.value)}
          rows={2}
          helperText="Ayuda a la IA a identificar mejor los ingredientes y cantidades"
        />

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
          disabled={loading || !file}
          onClick={analyze}
        >
          {loading ? 'Analizando con IA...' : (
            <>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13"></line>
                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
              </svg> Analizar con IA
            </>
          )}
        </Button>

        <p className="text-center text-xs text-gray-400">
          Requiere API Key de Gemini configurada en Ajustes
        </p>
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