import { useState } from 'react';
import { Download, Upload, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { storageService } from '../../services/storageService';

interface SettingsScreenProps {
  onClose: () => void;
  goals: { calories: number; protein: number; carbs: number; fat: number };
  onGoalsChange: (g: { calories: number; protein: number; carbs: number; fat: number }) => void;
}

export default function SettingsScreen({ onClose, goals, onGoalsChange }: SettingsScreenProps) {
  const [apiKey, setApiKey] = useState(storageService.getApiKey());
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const saveKey = () => {
    storageService.saveApiKey(apiKey);
    setToast({ message: 'API Key guardada localmente.', type: 'success' });
    setTimeout(() => setToast(null), 3000);
  };

  const handleExport = () => {
    const json = storageService.exportData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fitcar_respaldo_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setToast({ message: 'Respaldo exportado.', type: 'success' });
    setTimeout(() => setToast(null), 3000);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = storageService.importData(reader.result as string);
      setToast({ message: result.message, type: result.ok ? 'success' : 'error' });
      setTimeout(() => setToast(null), 3000);
    };
    reader.readAsText(file);
  };

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">Ajustes</h2>
        <button onClick={onClose} className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-400 dark:text-slate-500 hover:bg-slate-200 transition-colors">
          <span className="text-[16px] leading-none">✕</span>
        </button>
      </div>

      <div className="space-y-5">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50 mb-2">Metas diarias</h3>
          <div className="grid grid-cols-2 gap-2">
            <Input label="Calorías (kcal)" type="number" value={String(goals.calories)} onChange={(e) => onGoalsChange({ ...goals, calories: Number(e.target.value) || 0 })} />
            <Input label="Proteína (g)" type="number" value={String(goals.protein)} onChange={(e) => onGoalsChange({ ...goals, protein: Number(e.target.value) || 0 })} />
            <Input label="Carbohidratos (g)" type="number" value={String(goals.carbs)} onChange={(e) => onGoalsChange({ ...goals, carbs: Number(e.target.value) || 0 })} />
            <Input label="Grasas (g)" type="number" value={String(goals.fat)} onChange={(e) => onGoalsChange({ ...goals, fat: Number(e.target.value) || 0 })} />
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50 mb-2">API Key de Google Gemini</h3>
          <p className="text-xs text-slate-500 dark:text-slate-500 mb-2">Guarda tu clave para usar el análisis de fotos y dictado. Se almacena solo en tu celular (LocalStorage).</p>
          <Input label="API Key" type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} />
          <div className="flex gap-2 mt-2">
            <Button variant="emerald" fullWidth onClick={saveKey}>
              Guardar clave
            </Button>
          </div>
          <div className="bg-amber-50 dark:bg-amber-900/30 rounded-lg p-2 mt-2">
            <p className="text-xs text-amber-700 font-medium mb-1">¿Cómo obtenerla?</p>
            <ol className="text-xs text-amber-600 dark:text-amber-400 space-y-1 list-disc list-inside">
              <li>Ve a <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener" className="underline">Google AI Studio</a>.</li>
              <li>Inicia sesión y crea una API Key (gratis con límites).</li>
              <li>Copia la clave y pégala aquí.</li>
            </ol>
          </div>
        </div>

        <div className="border-t border-slate-100 dark:border-slate-700 pt-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50 mb-3">Respaldo de datos</h3>
          <p className="text-xs text-slate-500 dark:text-slate-500 mb-3">Tus registros y alimentos guardados están en este dispositivo.</p>
          <div className="flex gap-2">
            <Button variant="outline" fullWidth onClick={handleExport}>
              <Download className="w-4 h-4 mr-2" /> Exportar respaldo JSON
            </Button>
            <Button variant="outline" fullWidth onClick={() => document.getElementById('import-file')?.click()}>
              <Upload className="w-4 h-4 mr-2" /> Importar respaldo
            </Button>
            <input id="import-file" type="file" accept=".json" className="hidden" onChange={handleImport} />
          </div>
        </div>

        {toast && (
          <div className={`p-2 rounded-lg flex items-center gap-2 ${toast.type === 'success' ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 border border-emerald-100' : 'bg-red-50 dark:bg-red-900/30 text-red-700 border border-red-100'}`}>
            {toast.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            <span className="text-sm">{toast.message}</span>
          </div>
        )}
      </div>
    </Card>
  );
}
