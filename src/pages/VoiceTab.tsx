import DictationInput from '../components/register/DictationInput';

interface VoiceTabProps {
  onAnalysis: (analysis: any) => void;
}

export default function VoiceTab({ onAnalysis }: VoiceTabProps) {
  return (
    <div className="p-4 space-y-4">
      <div className="pt-safe-top">
        <h2 className="text-lg font-bold text-white mb-6">Registro por Voz</h2>
      </div>
      <DictationInput onAnalysis={onAnalysis} />
    </div>
  );
}