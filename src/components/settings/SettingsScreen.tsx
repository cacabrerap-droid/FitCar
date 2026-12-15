import { useState } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { storageService } from '../../services/storageService';

interface SettingsScreenProps {
  onClose: () => void;
  goals: { calories: number; protein: number; carbs: number; fat: number };
  onGoalsChange: (g: { calories: number; protein: number; carbs: number; fat: number }) => void;
}

export default function SettingsScreen({ onClose, goals, onGoalsChange }: SettingsScreenProps) {
  const [apiKey, setApiKey] = useState(storageService.getApiKey());
  const [showApiKey, setShowApiKey] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const saveKey = () => {
    storageService.saveApiKey(apiKey);
    setToast({ message: 'API Key guardada localmente', type: 'success' });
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
    setToast({ message: 'Respaldo exportado correctamente', type: 'success' });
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
    <Card variant="elevated" padding="lg" radius="3xl" className="animate-slide-up">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold text-white">Ajustes</h2>
        <button onClick={onClose} className="p-2 rounded-xl bg-surface text-gray-400 hover:bg-surface-hover active:scale-95 transition-all" aria-label="Cerrar">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>

      {toast && (
        <div className={`mb-4 p-3 rounded-xl flex items-center gap-2 animate-slide-up ${
          toast.type === 'success' 
            ? 'bg-emerald-500/20 border border-emerald-500/30 text-emerald-400' 
            : 'bg-red-500/20 border border-red-500/30 text-red-400'
        }`}>
          {toast.type === 'success' ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
          )}
          <span className="text-sm font-medium">{toast.message}</span>
        </div>
      )}

      <div className="space-y-6">
        <div className="border-b border-border pb-6">
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2.25a.75.75 0 0 1 .75.75v2.25a.75.75 0 0 1-1.5 0V3a.75.75 0 0 1 .75-.75z"></path>
            </svg>
            Metas diarias
          </h3>
          <p className="text-xs text-gray-400 mb-4">Personaliza tus objetivos nutricionales</p>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-4">
              <label className="block text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-2">Calorías</label>
              <input
                type="number"
                value={goals.calories}
                onChange={(e) => onGoalsChange({ ...goals, calories: parseInt(e.target.value) || 0 })}
                className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-white font-bold text-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 placeholder:text-gray-500"
                placeholder="1800"
              />
              <span className="text-xs text-gray-400 mt-1">kcal/día</span>
            </div>
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-4">
              <label className="block text-xs font-semibold text-blue-400 uppercase tracking-wider mb-2">Proteína</label>
              <input
                type="number"
                value={goals.protein}
                onChange={(e) => onGoalsChange({ ...goals, protein: parseInt(e.target.value) || 0 })}
                className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-white font-bold text-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 placeholder:text-gray-500"
                placeholder="140"
              />
              <span className="text-xs text-gray-400 mt-1">g/día</span>
            </div>
            <div className="bg-orange-500/10 border border-orange-500/20 rounded-2xl p-4">
              <label className="block text-xs font-semibold text-orange-400 uppercase tracking-wider mb-2">Carbohidratos</label>
              <input
                type="number"
                value={goals.carbs}
                onChange={(e) => onGoalsChange({ ...goals, carbs: parseInt(e.target.value) || 0 })}
                className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-white font-bold text-xl focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500 placeholder:text-gray-500"
                placeholder="198"
              />
              <span className="text-xs text-gray-400 mt-1">g/día</span>
            </div>
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4">
              <label className="block text-xs font-semibold text-amber-400 uppercase tracking-wider mb-2">Grasas</label>
              <input
                type="number"
                value={goals.fat}
                onChange={(e) => onGoalsChange({ ...goals, fat: parseInt(e.target.value) || 0 })}
                className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-white font-bold text-xl focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 placeholder:text-gray-500"
                placeholder="50"
              />
              <span className="text-xs text-gray-400 mt-1">g/día</span>
            </div>
          </div>
        </div>

        <div className="border-b border-border pb-6">
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
            </svg>
            API Key de Google Gemini
          </h3>
          <p className="text-xs text-gray-400 mb-4">
            Necesaria para análisis de fotos, dictado por voz y extracción de tablas nutricionales.
            Se guarda solo en tu dispositivo (LocalStorage).
          </p>
          <div className="relative">
            <input
              type={showApiKey ? 'text' : 'password'}
              placeholder="Pega tu API Key aquí"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full bg-surface border border-border rounded-xl px-4 py-3.5 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold pr-12"
            />
            <button
              type="button"
              onClick={() => setShowApiKey(!showApiKey)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gold transition-colors p-1"
              aria-label={showApiKey ? 'Ocultar clave' : 'Mostrar clave'}
            >
              {showApiKey ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-4.42 0-7.99-3.6-7.99-8s3.57-8 7.99-8c3.73 0 6.84 2.55 7.99 6.94"></path>
                  <line x1="1" y1="1" x2="23" y2="23"></line>
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
              )}
            </button>
          </div>
          <Button variant="emerald" fullWidth onClick={saveKey} className="mt-3">
            Guardar clave
          </Button>
          
          <div className="mt-4 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20">
            <p className="text-xs font-semibold text-amber-400 mb-2 flex items-center gap-1">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
              ¿Cómo obtener tu API Key gratis?
            </p>
            <ol className="text-xs text-amber-300 space-y-1.5 list-decimal list-inside">
              <li>Ve a <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="underline hover:text-amber-200">Google AI Studio</a></li>
              <li>Inicia sesión con tu cuenta de Google</li>
              <li>Clic en "Create API Key" → "Create API key in new project"</li>
              <li>Copia la clave generada y pégala arriba</li>
            </ol>
            <p className="text-xs text-amber-500 mt-2">Es gratis con límites generosos. La clave nunca sale de tu dispositivo.</p>
          </div>
        </div>

        <div className="border-b border-border pb-6">
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="17 8 12 3 7 8"></polyline>
              <line x1="12" y1="3" x2="12" y2="15"></line>
            </svg>
            Respaldo de datos
          </h3>
          <p className="text-xs text-gray-400 mb-4">
            Tus registros y alimentos guardados están solo en este dispositivo.
            Exporta e importa para transferir entre dispositivos.
          </p>
          <div className="flex gap-2">
            <Button variant="outline" fullWidth onClick={handleExport} className="border-border/50 hover:bg-surface-hover">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 mr-2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="7 10 12 15 17 10"></polyline>
                <line x1="12" y1="15" x2="12" y2="3"></line>
              </svg>
              Exportar respaldo JSON
            </Button>
            <Button variant="outline" fullWidth onClick={() => document.getElementById('import-file')?.click()} className="border-border/50 hover:bg-surface-hover">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 mr-2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="17 8 12 3 7 8"></polyline>
                <line x1="12" y1="3" x2="12" y2="15"></line>
              </svg>
              Importar respaldo
            </Button>
            <input id="import-file" type="file" accept=".json" className="hidden" onChange={handleImport} />
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-4">Acerca de</h3>
          <div className="space-y-2 text-xs text-gray-400">
            <div className="flex justify-between"><span>Versión</span><span className="font-medium text-white">1.0.0</span></div>
            <div className="flex justify-between"><span>Almacenamiento</span><span className="font-medium text-white">LocalStorage</span></div>
            <div className="flex justify-between"><span>IA</span><span className="font-medium text-white">Gemini 2.5 Flash</span></div>
          </div>
        </div>
      </div>
    </Card>
  );
}