import { useState, useEffect, useRef, useCallback } from 'react';
import { Camera, Barcode, Image as ImageIcon, Send, AlertCircle, Search, X } from 'lucide-react';
import { Card } from '../ui/Card';
import { Input, Textarea } from '../ui/Input';
import { Button } from '../ui/Button';
import { fetchProductByBarcode } from '../../services/openfoodfactsService';
import { geminiService } from '../../services/geminiService';
import type { OFFProduct } from '../../services/openfoodfactsService';
import type { AIAnalysis } from '../../types';

declare const Html5Qrcode: any;

interface BarcodeScannerProps {
  onProduct: (product: any) => void;
  onAnalysis: (analysis: AIAnalysis) => void;
}

export default function BarcodeScanner({ onProduct, onAnalysis }: BarcodeScannerProps) {
  const [scanning, setScanning] = useState(false);
  const [product, setProduct] = useState<OFFProduct | null>(null);
  const [manualBarcode, setManualBarcode] = useState('');
  const [labelPhoto, setLabelPhoto] = useState<File | null>(null);
  const [labelPreview, setLabelPreview] = useState<string | null>(null);
  const [labelContext, setLabelContext] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const html5QrcodeRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      if (html5QrcodeRef.current) {
        html5QrcodeRef.current.stop().catch(() => {});
      }
    };
  }, []);

  const startScan = useCallback(async () => {
    if (!Html5Qrcode) {
      setError('Librería de escáner no disponible. Usa el código manual.');
      return;
    }
    if (!containerRef.current) return;

    setError(null);
    setScanning(true);
    
    try {
      const id = 'qr-reader';
      containerRef.current.id = id;
      const html5Qrcode = new Html5Qrcode(id);
      html5QrcodeRef.current = html5Qrcode;
      
      const cameras = await Html5Qrcode.getCameras();
      if (cameras.length === 0) throw new Error('No se encontró cámara.');
      
      const backCamera = cameras.find((c: any) => c.label.toLowerCase().includes('back')) || cameras[0];
      
      await html5Qrcode.start(
        backCamera.id,
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decodedText: string) => {
          handleBarcode(decodedText);
        },
        () => {}
      );
    } catch (e: any) {
      setScanning(false);
      setError(e.message || 'No se pudo iniciar la cámara. Prueba ingresando el código manualmente.');
    }
  }, []);

  const stopScan = useCallback(async () => {
    if (html5QrcodeRef.current) {
      try {
        await html5QrcodeRef.current.stop();
      } catch {}
      html5QrcodeRef.current = null;
    }
    setScanning(false);
  }, []);

  const handleBarcode = useCallback(async (code: string) => {
    await stopScan();
    try {
      const p = await fetchProductByBarcode(code);
      if (!p) throw new Error('Producto no encontrado en Open Food Facts.');
      setProduct(p);
      setSuccess(true);
    } catch (e: any) {
      setError(e.message || 'Producto no encontrado.');
      setManualBarcode(code);
    }
  }, [stopScan]);

  const lookupManual = useCallback(async () => {
    if (!manualBarcode.trim()) return;
    setLoading(true);
    setError(null);
    setSuccess(false);
    
    try {
      const p = await fetchProductByBarcode(manualBarcode.trim());
      if (!p) throw new Error('Producto no encontrado en Open Food Facts.');
      setProduct(p);
      setSuccess(true);
    } catch (e: any) {
      setError(e.message || 'Producto no encontrado.');
    } finally {
      setLoading(false);
    }
  }, [manualBarcode]);

  const handleLabelFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] || null;
    if (f) {
      if (!f.type.startsWith('image/')) return setError('Debe ser una imagen');
      if (f.size > 10 * 1024 * 1024) return setError('Máximo 10 MB');
      setLabelPhoto(f);
      setLabelPreview(URL.createObjectURL(f));
      setError(null);
    }
  }, []);

  const removeLabelPhoto = useCallback(() => {
    setLabelPhoto(null);
    setLabelPreview(null);
  }, []);

  const analyzeLabel = useCallback(async () => {
    if (!labelPhoto) return setError('Selecciona una foto de la tabla nutricional.');
    if (!geminiService['apiKey']) return setError('Configura tu API Key de Gemini en Ajustes.');
    
    setLoading(true);
    setError(null);
    setSuccess(false);
    
    try {
      const base64 = await fileToBase64(labelPhoto);
      const analysis = await geminiService.analyzeNutritionLabel(base64, labelPhoto.type);
      setSuccess(true);
      setLabelPhoto(null);
      setLabelPreview(null);
      onAnalysis(analysis);
    } catch (e: any) {
      setError(e.message || 'No se pudo extraer la tabla nutricional.');
    } finally {
      setLoading(false);
    }
  }, [labelPhoto, onAnalysis]);

  return (
    <Card variant="outlined" padding="lg" radius="3xl">
      <div className="space-y-4">
        <div className="relative">
          <div className="flex items-center justify-between mb-3">
            <span className="font-semibold text-slate-800">Escáner de código de barras</span>
            {scanning && (
              <span className="text-xs font-medium text-emerald-600 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Escaneando...
              </span>
            )}
          </div>

          <div 
            ref={containerRef} 
            className="aspect-video bg-slate-100 rounded-2xl border-2 border-slate-200 flex items-center justify-center relative overflow-hidden"
          >
            {!scanning && (
              <div className="text-center text-slate-400 p-4">
                <Camera className="w-16 h-16 mx-auto mb-3 text-slate-300" />
                <p className="text-sm font-medium text-slate-500">Apunta al código de barras</p>
                <p className="text-xs text-slate-400 mt-1">EAN-13, UPC-A, etc.</p>
              </div>
            )}
            
            {scanning && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-64 h-32 border-2 border-emerald-500 rounded-lg animate-pulse relative">
                  <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-emerald-500" />
                  <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-emerald-500" />
                  <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-emerald-500" />
                  <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-emerald-500" />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            variant={scanning ? 'danger' : 'emerald'}
            size="md"
            fullWidth
            onClick={scanning ? stopScan : startScan}
            disabled={loading}
          >
            {scanning ? <><X className="w-4 h-4 mr-2" /> Detener</> : <><Camera className="w-4 h-4 mr-2" /> Iniciar cámara</>}
          </Button>
        </div>

        <div className="flex gap-2">
          <Input
            placeholder="Código de barras (EAN/UPC)"
            value={manualBarcode}
            onChange={(e) => setManualBarcode(e.target.value)}
            leftIcon={<Barcode className="w-5 h-5" />}
          />
          <Button
            variant="emerald"
            size="md"
            loading={loading}
            disabled={loading || !manualBarcode.trim()}
            onClick={lookupManual}
          >
            {loading ? '...' : <><Search className="w-4 h-4 mr-2" /> Buscar</>}
          </Button>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {success && product && (
          <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 animate-scale-in">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                  <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
              </div>
              <div className="flex-1">
                <p className="font-semibold text-emerald-800">¡Producto encontrado!</p>
                <p className="text-sm text-emerald-700">{product.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-4 text-sm text-emerald-700 mb-3">
              {product.brand && <span className="flex items-center gap-1"><Search className="w-4 h-4" />{product.brand}</span>}
              <span className="flex items-center gap-1"><Barcode className="w-4 h-4" />{product.barcode}</span>
              <span className="flex items-center gap-1">{product.servingSize}</span>
            </div>
            <Button variant="emerald" fullWidth onClick={() => onProduct(product)}>
              Usar este producto
            </Button>
          </div>
        )}

        <div className="relative my-2">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-4 bg-white text-slate-400">O</span>
          </div>
        </div>

        <div className="space-y-3">
          <div className="font-semibold text-slate-800">Foto de tabla nutricional</div>
          
          {labelPreview ? (
            <div className="relative aspect-video rounded-2xl overflow-hidden border-2 border-emerald-200 bg-emerald-50">
              <img src={labelPreview} alt="Tabla nutricional" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={removeLabelPhoto}
                className="absolute top-3 right-3 p-2 rounded-full bg-white/90 backdrop-blur text-red-500 hover:bg-red-50"
                aria-label="Eliminar imagen"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <label className="w-full aspect-video rounded-2xl border-2 border-dashed border-slate-200 bg-white hover:border-emerald-300 hover:bg-emerald-50 transition-all flex flex-col items-center justify-center p-6 gap-3 cursor-pointer">
              <ImageIcon className="w-12 h-12 text-slate-300" />
              <p className="font-medium text-slate-600">Seleccionar foto de la tabla</p>
              <p className="text-xs text-slate-400">La IA extraerá los valores nutricionales</p>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleLabelFile}
              />
            </label>
          )}

          <Textarea
            label="Contexto (opcional)"
            placeholder="Porción consumida, ej: 1 unidad (30g)"
            value={labelContext}
            onChange={(e) => setLabelContext(e.target.value)}
            rows={1}
          />

          <Button
            variant="outline"
            size="lg"
            fullWidth
            loading={loading}
            disabled={loading || !labelPhoto}
            onClick={analyzeLabel}
          >
            {loading ? 'Extrayendo con IA...' : <><Send className="w-5 h-5 mr-2" /> Extraer con IA</>}
          </Button>

          <p className="text-center text-xs text-slate-400">
            Si el producto no existe en la base de datos, usa esta opción
          </p>
        </div>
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
