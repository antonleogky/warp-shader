import { ChevronsUpDown } from "lucide-react";
import { SHADER_LIST } from "@/shaders/registry";
import { cn } from "@/panel/lib/utils";

/**
 * Top-level shader picker. Scales to any number of registered shaders
 * (see src/shaders/registry.js).
 */
export function ShaderSelect({ value, onChange, className }) {
  return (
    <div className={cn("relative", className)}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Shader"
        className={cn(
          "type-label h-9 w-full cursor-pointer appearance-none rounded-full",
          "border border-border bg-background pl-3.5 pr-9 text-foreground outline-none",
          "transition-[box-shadow,border-color] duration-150 ease-[cubic-bezier(0.2,0,0,1)]",
          "hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
        )}
      >
        {SHADER_LIST.map((s) => (
          <option key={s.id} value={s.id}>
            {s.label}
          </option>
        ))}
      </select>
      <ChevronsUpDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
    </div>
  );
}
