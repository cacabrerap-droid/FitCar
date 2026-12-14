import { useState, useEffect, useRef } from 'react';
import { Smartphone, AlertCircle, Send } from 'lucide-react';
import { Card } from '../ui/Card';
import { Textarea, Input } from '../ui/Input';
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
  const [labelContext, setLabelContext] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if (scanning && Html5Qrcode && containerRef.current) {
        Html5Qrcode.clear(containerRef.current.id).catch(() => {});
      }
    };
  }, [scanning]);

  const startScan = async () => {
    if (!Html5Qrcode) return setError('Librería de escáner no disponible.');
    setError(null);
    try {
      setScanning(true);
      const id = 'qr-reader';
      containerRef.current!.id = id;
      const html5Qrcode = new Html5Qrcode(id);
      const cameras = await Html5Qrcode.getCameras();
      if (cameras.length === 0) throw new Error('No se encontró cámara.');
      await html5Qrcode.start(cameras[0].id, { fps: 10, qrbox: 250 }, (decodedText: string) => {
        handleBarcode(decodedText);
      });
    } catch (e: any) {
      setScanning(false);
      setError(e.message || 'No se pudo iniciar la cámara. Prueba ingresando el código manualmente.');
    }
  };

  const handleBarcode = async (code: string) => {
    setScanning(false);
    try {
      const p = await fetchProductByBarcode(code);
      if (!p) throw new Error('Producto no encontrado en Open Food Facts.');
      setProduct(p);
    } catch (e: any) {
      setError(e.message || 'Producto no encontrado.');
      setManualBarcode(code);
    }
  };

  const lookupManual = async () => {
    if (!manualBarcode.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const p = await fetchProductByBarcode(manualBarcode.trim());
      if (!p) throw new Error('Producto no encontrado en Open Food Facts.');
      setProduct(p);
    } catch (e: any) {
      setError(e.message || 'Producto no encontrado.');
    } finally {
      setLoading(false);
    }
  };

  const analyzeLabel = async () => {
    if (!labelPhoto) return setError('Toma una foto de la tabla nutricional.');
    if (!geminiService['apiKey']) return setError('Configura tu API Key de Gemini en Ajustes.');
    setLoading(true);
    setError(null);
    try {
      const base64 = await fileToBase64(labelPhoto);
      const analysis = await geminiService.analyzeNutritionLabel(base64, labelPhoto.type);
      onAnalysis(analysis);
      setLabelPhoto(null);
    } catch (e: any) {
      setError(e.message || 'No se pudo extraer la tabla nutricional.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">Código de barras (EAN/UPC)</span>
          {scanning && <span className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1">Escaneando<span className="animate-pulse">.</span></span>}
        </div>
        <div ref={containerRef} className="aspect-video bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center mb-1">
          {!scanning && (
            <div className="text-center text-slate-400 dark:text-slate-500">
              <Smartphone className="w-10 h-10 mx-auto mb-1" />
              <p className="text-xs">Apunta al código de barras</p>
            </div>
          )}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" fullWidth onClick={startScan} disabled={scanning}>
            {scanning ? 'Detener escáner' : 'Iniciar cámara'}
          </Button>
          <Input
            placeholder="Código"
            value={manualBarcode}
            onChange={(e) => setManualBarcode(e.target.value)}
          />
          <Button variant="emerald" disabled={loading || !manualBarcode.trim()} onClick={lookupManual}>
            {loading ? '...' : 'Buscar'}
          </Button>
        </div>
        {error && <div className="flex items-center gap-2 text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 rounded-lg p-2"><AlertCircle className="w-4 h-4" /><span>{error}</span></div>}

        {product && (
          <div className="bg-emerald-50 dark:bg-emerald-900/30 rounded-xl p-3 border border-emerald-100">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold text-emerald-700 uppercase">Encontrado</span>
              <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{product.name}</span>
              {product.brand && <span className="text-xs text-slate-500 dark:text-slate-500 ml-1">· {product.brand}</span>}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 dark:text-slate-500">{product.barcode} · {product.servingSize}</div>
            <Button variant="emerald" fullWidth onClick={() => onProduct(product)}>
              Usar este producto
            </Button>
          </div>
        )}

        <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl p-3 text-center">
          <input
            id="label-input"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => setLabelPhoto(e.target.files?.[0] || null)}
          />
          <label htmlFor="label-input" className="flex flex-col items-center gap-1 text-xs text-slate-600 dark:text-slate-400 dark:text-slate-500 hover:text-emerald-600 dark:text-emerald-400 underline underline-offset-4 cursor-pointer">
            <span>📷</span>
            <span>Seleccionar imagen de tabla nutricional</span>
          </label>
        </div>
        <Textarea label="Contexto (opcional)" placeholder="Porción consumida, por ejemplo: 1 unidad (30 g)" value={labelContext} onChange={(e) => setLabelContext(e.target.value)} rows={1} />
        <Button variant="outline" fullWidth disabled={loading || !labelPhoto} onClick={analyzeLabel}>
          {loading ? 'Extrayendo...' : <><Send className="w-4 h-4 mr-2" /> Extraer con IA</>}
        </Button>
        <p className="text-xs text-slate-400 dark:text-slate-500">Si el producto no existe, usa la foto del envase y la IA completará los datos.</p>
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
