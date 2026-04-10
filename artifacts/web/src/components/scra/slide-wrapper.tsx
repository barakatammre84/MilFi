import { useState, useEffect } from "react";

interface SlideProps {
  children: React.ReactNode;
  dir: "fwd" | "back";
}

export function Slide({ children, dir }: SlideProps) {
  const [vis, setVis] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVis(true), 10);
    return () => clearTimeout(t);
  }, []);

  return (
    <div
      className="transition-all duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
      style={{
        transform: vis ? "translateX(0)" : dir === "fwd" ? "translateX(60px)" : "translateX(-60px)",
        opacity: vis ? 1 : 0,
      }}
    >
      {children}
    </div>
  );
}
