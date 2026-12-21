import {
  AlignLeft,
  Braces,
  Calculator,
  Code2,
  Crop,
  FileImage,
  FilePlus2,
  Files,
  FileText,
  Image,
  Maximize2,
  Minimize2,
  Percent,
  QrCode,
  RefreshCw,
  RotateCw,
  Scissors,
  Wrench,
} from 'lucide-react';

const ICON_MAP = {
  FileText,
  Image,
  AlignLeft,
  Code2,
  Calculator,
  FilePlus2,
  Files,
  Scissors,
  RotateCw,
  FileImage,
  Minimize2,
  Maximize2,
  RefreshCw,
  Crop,
  Braces,
  QrCode,
  Percent,
} as const;

export function ToolIcon({
  name,
  className = 'w-5 h-5',
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICON_MAP[name as keyof typeof ICON_MAP] ?? Wrench;
  return <Icon className={className} aria-hidden="true" />;
}
