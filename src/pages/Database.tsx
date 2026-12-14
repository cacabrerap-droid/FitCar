import MealsDatabase from '../components/register/MealsDatabase';

export default function Database() {
  return (
    <div className="p-4 space-y-4">
      <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">Mis alimentos y productos</h2>
      <p className="text-xs text-slate-500 dark:text-slate-500">
        Aquí están los productos que escaneaste o guardaste desde el análisis de IA.
      </p>
      <MealsDatabase onProduct={() => {}} />
    </div>
  );
}
