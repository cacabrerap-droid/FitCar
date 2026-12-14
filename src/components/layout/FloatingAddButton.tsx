import { Plus } from 'lucide-react';
import { Button } from '../ui/Button';

interface FloatingAddButtonProps {
  onPress: () => void;
}

export default function FloatingAddButton({ onPress }: FloatingAddButtonProps) {
  return (
    <Button
      variant="emerald"
      className="fixed right-6 bottom-[calc(env(safe-area-inset-bottom)+100px)] z-50 w-14 h-14 rounded-full shadow-card"
      onClick={onPress}
    >
      <Plus className="w-6 h-6" />
    </Button>
  );
}
