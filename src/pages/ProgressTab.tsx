import { useState, useMemo, useEffect } from 'react';
import { TrendingUp, Target, Calendar, Download, Upload, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { storageService } from '../services/storageService';
import { formatNumber, formatDate } from '../components/ui/utils';
import type { DailyLog, DailyGoals } from '../types';

const WEIGHT_KEY = 'fitcar_weight_history_v1';

export default function ProgressTab() {
  const [goals] = useState<DailyGoals>(storageService.getGoals());
  const [logs] = useState<DailyLog[]>(storageService.getLogs());
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [showWeightInput, setShowWeightInput] = useState(false);
  const [weightInput, setWeightInput] = useState('');
  const [currentWeight, setCurrentWeight] = useState<number | null>(null);
  const [targetWeight, setTargetWeight] = useState(70);

  useEffect(() => {
    const savedWeight = localStorage.getItem('fitcar_current_weight');
    const savedTarget = localStorage.getItem('fitcar_target_weight');
    if (savedWeight) setCurrentWeight(parseFloat(savedWeight));
    if (savedTarget) setTargetWeight(parseFloat(savedTarget));
  }, []);

  const weekStart = useMemo(() => {
    const d = new Date(currentWeek);
    d.setDate(d.getDate() - d.getDay());
    d.setHours(0, 0, 0, 0);
    return d;
  }, [currentWeek]);

  const weekEnd = useMemo(() => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + 6);
    d.setHours(23, 59, 59, 999);
    return d;
  }, [weekStart]);

  const weekDays = useMemo(() => {
    const days: Date[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(weekStart);
      d.setDate(d.getDate() + i);
      days.push(d);
    }
    return days;
  }, [weekStart]);

  const weekLogs = useMemo(() => {
    return logs.filter(log => {
      const logDate = new Date(log.date + 'T00:00:00');
      return logDate >= weekStart && logDate <= weekEnd;
    });
  }, [logs, weekStart, weekEnd]);

  const weekTotals = useMemo(() => {
    let calories = 0, protein = 0, carbs = 0, fat = 0;
    weekLogs.forEach(log => {
      log.meals.forEach(meal => {
        meal.items.forEach(item => {
          calories += item.macros.calories || 0;
          protein += item.macros.protein || 0;
          carbs += item.macros.carbs || 0;
          fat += item.macros.fat || 0;
        });
      });
    });
    const daysWithData = weekLogs.length || 1;
    return {
      calories: Math.round(calories / daysWithData),
      protein: Math.round(protein / daysWithData * 10) / 10,
      carbs: Math.round(carbs / daysWithData * 10) / 10,
      fat: Math.round(fat / daysWithData * 10) / 10,
    };
  }, [weekLogs, weekStart, weekEnd]);

  const weightHistory = useMemo(() => {
    try {
      const saved = localStorage.getItem(WEIGHT_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  }, [logs]);

  const estimatedWeeks = useMemo(() => {
    if (!currentWeight || currentWeight <= targetWeight) return 0;
    const weeklyDeficit = Math.max(0, goals.calories - weekTotals.calories);
    if (weeklyDeficit <= 0) return 0;
    const kcalPerKg = 7700;
    const kgToLose = currentWeight - targetWeight;
    return Math.ceil((kgToLose * kcalPerKg) / weeklyDeficit);
  }, [currentWeight, targetWeight, goals.calories, weekTotals.calories]);

  const handleWeightSave = () => {
    const weight = parseFloat(weightInput);
    if (!isNaN(weight) && weight > 0) {
      setCurrentWeight(weight);
      localStorage.setItem('fitcar_current_weight', weight.toString());
      const newHistory = [...weightHistory, { date: new Date().toISOString().slice(0, 10), weight }];
      localStorage.setItem(WEIGHT_KEY, JSON.stringify(newHistory));
      setShowWeightInput(false);
      setWeightInput('');
    }
  };

  const handleTargetWeightSave = (e: React.ChangeEvent<HTMLInputElement>) => {
    const weight = parseFloat(e.target.value);
    if (!isNaN(weight) && weight > 0) {
      setTargetWeight(weight);
      localStorage.setItem('fitcar_target_weight', weight.toString());
    }
  };

  const shiftWeek = (delta: number) => {
    const next = new Date(currentWeek);
    next.setDate(next.getDate() + delta * 7);
    setCurrentWeek(next);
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
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      storageService.importData(reader.result as string);
      window.location.reload();
    };
    reader.readAsText(file);
  };

  return (
    <div className="p-4 space-y-4 pb-safe-bottom">
      {/* Weekly Strip */}
      <Card variant="outlined" padding="md" radius="2xl" className="animate-slide-up border-border/50">
        <div className="flex items-center justify-between mb-4">
          <button onClick={() => shiftWeek(-1)} className="p-2 rounded-xl bg-surface text-gray-400 hover:bg-surface-hover transition-colors" aria-label="Semana anterior">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="font-semibold text-white">
            {weekStart.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })} - {weekEnd.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })}
          </span>
          <button onClick={() => shiftWeek(1)} className="p-2 rounded-xl bg-surface text-gray-400 hover:bg-surface-hover transition-colors" aria-label="Semana siguiente">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
        <div className="flex gap-1 overflow-x-auto pb-2">
          {weekDays.map((day) => {
            const dayStr = day.toISOString().slice(0, 10);
            const dayLog = weekLogs.find(l => l.date === dayStr);
            const dayCalories = dayLog?.meals.reduce((sum, m) => sum + m.items.reduce((s, item) => s + (item.macros.calories || 0), 0), 0) || 0;
            const pct = goals.calories > 0 ? Math.min(dayCalories / goals.calories, 1) : 0;
            const isToday = dayStr === new Date().toISOString().slice(0, 10);
            return (
              <div key={dayStr} className="flex-shrink-0 w-14 flex flex-col items-center gap-1.5">
                <span className={`text-xs font-medium ${isToday ? 'text-gold' : 'text-gray-500'}`}>
                  {day.toLocaleDateString('es-ES', { weekday: 'short' }).replace('.', '')}
                </span>
                <div className="relative w-10 h-10">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="42" stroke="#26262B" strokeWidth="6" fill="none" />
                    <circle
                      cx="50" cy="50" r="42"
                      stroke={dayCalories > goals.calories ? '#EF4444' : '#EAB308'}
                      strokeWidth="6"
                      fill="none"
                      strokeDasharray="263.89"
                      strokeDashoffset={263.89 * (1 - pct)}
                      strokeLinecap="round"
                      className="transition-all duration-500"
                    />
                  </svg>
                  {isToday && <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold text-gold">Hoy</span>}
                </div>
                <span className="text-[10px] text-gray-500">{dayCalories > 0 ? `${Math.round(dayCalories/1000)}k` : '—'}</span>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Goal Card */}
      <Card variant="elevated" padding="lg" radius="3xl" className="animate-slide-up">
        <div className="flex items-center gap-2 mb-4">
          <span className="w-10 h-10 rounded-xl bg-gold/20 flex items-center justify-center">
            <Target className="w-5 h-5 text-gold" />
          </span>
          <h3 className="font-bold text-white">Objetivo de Peso</h3>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-surface rounded-2xl p-4">
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Peso Actual</label>
            <div className="flex items-center gap-2">
              <span className="text-3xl font-extrabold text-white">{currentWeight ? `${currentWeight.toFixed(1)} kg` : '—'}</span>
              {currentWeight && (
                <button onClick={() => { setWeightInput(currentWeight.toString()); setShowWeightInput(true); }} className="ml-auto p-2 rounded-xl bg-surface-hover text-gray-400 hover:text-white transition-colors" aria-label="Actualizar peso">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                </button>
              )}
            </div>
          </div>
          <div className="bg-surface rounded-2xl p-4">
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Peso Meta</label>
            <Input
              type="number"
              step="0.1"
              min="30"
              max="200"
              value={targetWeight}
              onChange={handleTargetWeightSave}
              className="bg-transparent border-0 text-3xl font-extrabold text-white placeholder:text-gray-500 focus:ring-0"
            />
          </div>
        </div>

        {currentWeight && currentWeight > targetWeight && (
          <div className="bg-gradient-gold/10 border border-gold/30 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-gold">Semanas estimadas para alcanzar la meta</span>
              <span className="text-2xl font-extrabold text-gold">{estimatedWeeks > 0 ? estimatedWeeks : '∞'}</span>
            </div>
            <div className="h-2 bg-surface rounded-full overflow-hidden">
              <div className="h-full gradient-gold rounded-full transition-all" style={{ width: `${Math.min(estimatedWeeks / 52, 1) * 100}%` }} />
            </div>
            <p className="text-xs text-gray-400 mt-2">Basado en tu déficit calórico promedio semanal ({goals.calories - weekTotals.calories > 0 ? formatNumber(goals.calories - weekTotals.calories) : 0} kcal/día)</p>
          </div>
        )}

        {showWeightInput && (
          <div className="mt-4 flex gap-2 animate-slide-up">
            <Input
              type="number"
              step="0.1"
              placeholder="Nuevo peso (kg)"
              value={weightInput}
              onChange={e => setWeightInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleWeightSave()}
              className="flex-1"
            />
            <Button variant="emerald" onClick={handleWeightSave}>Guardar</Button>
            <Button variant="outline" onClick={() => setShowWeightInput(false)}>Cancelar</Button>
          </div>
        )}

        <Button variant="outline" fullWidth onClick={() => { setWeightInput(currentWeight?.toString() || ''); setShowWeightInput(true); }} className="mt-4 border-border/50 hover:bg-surface-hover">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 mr-2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          {currentWeight ? 'Actualizar Progreso' : 'Registrar Peso Inicial'}
        </Button>
      </Card>

      {/* Statistics */}
      <Card variant="elevated" padding="lg" radius="3xl" className="animate-slide-up">
        <div className="flex items-center gap-2 mb-4">
          <span className="w-10 h-10 rounded-xl bg-emerald/20 flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-emerald" />
          </span>
          <h3 className="font-bold text-white">Estadísticas Semanales</h3>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-surface rounded-2xl p-4">
            <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Promedio Calorías</div>
            <div className="text-3xl font-extrabold text-white">{formatNumber(weekTotals.calories)}</div>
            <div className="text-xs text-gray-400 mt-1">Meta: {formatNumber(goals.calories)} kcal</div>
            <div className="h-1.5 bg-surface-hover rounded-full overflow-hidden mt-2">
              <div className="h-full gradient-gold rounded-full" style={{ width: `${goals.calories > 0 ? Math.min(weekTotals.calories / goals.calories, 1) : 0}%` }} />
            </div>
          </div>
          <div className="bg-surface rounded-2xl p-4">
            <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Registros de Peso</div>
            <div className="text-3xl font-extrabold text-white">{weightHistory.length}</div>
            <div className="text-xs text-gray-400 mt-1">Esta semana</div>
            {weightHistory.length > 0 && (
              <div className="mt-2 text-sm text-gray-400">
                Último: {weightHistory[weightHistory.length - 1].weight} kg el {formatDate(weightHistory[weightHistory.length - 1].date)}
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Proteína', value: `${weekTotals.protein}g`, color: 'text-blue-400', goal: goals.protein },
            { label: 'Carbos', value: `${weekTotals.carbs}g`, color: 'text-orange-400', goal: goals.carbs },
            { label: 'Grasas', value: `${weekTotals.fat}g`, color: 'text-amber-400', goal: goals.fat },
          ].map(({ label, value, color, goal }) => (
            <div key={label} className="bg-surface rounded-2xl p-3 text-center">
              <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{label}</div>
              <div className={`text-xl font-bold ${color} mt-1`}>{value}</div>
              <div className="text-[10px] text-gray-500 mt-0.5">Meta: {goal}g</div>
            </div>
          ))}
        </div>
      </Card>

      {/* Data Management */}
      <Card variant="outlined" padding="lg" radius="3xl" className="animate-slide-up border-border/50">
        <h3 className="font-bold text-white mb-4">Respaldo de Datos</h3>
        <p className="text-sm text-gray-400 mb-4">Tus datos se guardan localmente. Exporta para respaldar o transferir entre dispositivos.</p>
        <div className="flex gap-2">
          <Button variant="outline" fullWidth onClick={handleExport} className="border-border/50 hover:bg-surface-hover">
            <Download className="w-4 h-4 mr-2" /> Exportar JSON
          </Button>
          <Button variant="outline" fullWidth onClick={() => document.getElementById('import-file')?.click()} className="border-border/50 hover:bg-surface-hover">
            <Upload className="w-4 h-4 mr-2" /> Importar JSON
          </Button>
          <input id="import-file" type="file" accept=".json" className="hidden" onChange={handleImport} />
        </div>
      </Card>

      {/* Weight History Chart */}
      {weightHistory.length > 1 && (
        <Card variant="elevated" padding="lg" radius="3xl" className="animate-slide-up">
          <div className="flex items-center gap-2 mb-4">
            <span className="w-10 h-10 rounded-xl bg-protein/20 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-protein" />
            </span>
            <h3 className="font-bold text-white">Historial de Peso</h3>
          </div>
          <div className="h-48 relative">
            <svg className="w-full h-full" viewBox="0 0 300 180" preserveAspectRatio="none">
              <defs>
                <linearGradient id="weightGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#EAB308" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#EAB308" stopOpacity="0" />
                </linearGradient>
              </defs>
              {(() => {
                const maxWeight = Math.max(...weightHistory.map(w => w.weight)) + 2;
                const minWeight = Math.max(0, Math.min(...weightHistory.map(w => w.weight)) - 2);
                const range = maxWeight - minWeight || 1;
                const points = weightHistory.map((w, idx) => {
                  const x = (idx / (weightHistory.length - 1)) * 280 + 10;
                  const y = 170 - ((w.weight - minWeight) / range) * 150;
                  return `${x},${y}`;
                }).join(' ');
                return (
                  <>
                    <polyline
                      fill="none"
                      stroke="url(#weightGradient)"
                      strokeWidth="2"
                      points={points}
                    />
                    <polyline
                      fill="none"
                      stroke="#EAB308"
                      strokeWidth="2.5"
                      points={points}
                    />
                    {weightHistory.map((w, idx) => {
                      const x = (idx / (weightHistory.length - 1)) * 280 + 10;
                      const y = 170 - ((w.weight - minWeight) / range) * 150;
                      return <circle key={idx} cx={x} cy={y} r={4} fill="#EAB308" stroke="#050505" strokeWidth={2} />;
                    })}
                  </>
                );
              })()}
            </svg>
          </div>
        </Card>
      )}
    </div>
  );
}