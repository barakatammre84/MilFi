interface ProgressBarProps {
  step: number;
  total?: number;
}

export function ScraProgressBar({ step, total = 5 }: ProgressBarProps) {
  return (
    <div className="flex gap-1.5 mb-8">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`flex-1 h-1 rounded-full transition-colors duration-400 ${
            i < step ? "bg-primary" : "bg-border"
          }`}
        />
      ))}
    </div>
  );
}
