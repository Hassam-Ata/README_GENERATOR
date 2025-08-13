import { clsx } from "clsx";

interface ProgressProps {
  value: number;
  max: number;
  className?: string;
}

export function Progress({ value, max, className }: ProgressProps) {
  const percentage = (value / max) * 100;

  return (
    <div className={clsx("w-full bg-gray-800 rounded-full h-2", className)}>
      <div
        className="bg-white h-2 rounded-full transition-all duration-300"
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}
