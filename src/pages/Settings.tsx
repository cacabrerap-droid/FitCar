import type { DailyGoals } from '../types';
import SettingsScreen from '../components/settings/SettingsScreen';

export interface SettingsProps {
  goals: DailyGoals;
  onGoalsChange: (g: DailyGoals) => void;
  onClose: () => void;
}

export default function Settings({ goals, onGoalsChange, onClose }: SettingsProps) {
  return (
    <SettingsScreen goals={goals} onGoalsChange={onGoalsChange} onClose={onClose} />
  );
}
