// ── STEPPER FIELD ─────────────────────────────────────────────────────────────
// Integer selector with −/+ buttons and a typeable value. Clearer UX than a
// scrub for small discrete ranges (e.g. active color count).
// ─────────────────────────────────────────────────────────────────────────────

import { useEffect, useRef, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { usePanel } from "@/panel/PanelContext";
import { clamp } from "@/panel/lib/color";
import { PANEL_SETTING_PY } from "@/panel/lib/settingLayout";
import { cn } from "@/panel/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/panel/components/ui/tooltip";

export function StepperField({
  label,
  hint,
  value,
  onChange,
  min = 0,
  max = 99,
  step = 1,
  className,
}) {
  const { notifyChange } = usePanel();
  const [local, setLocal] = useState(value);
  const [editing, setEditing] = useState(false);
  // Mirrors the committed value so rapid synchronous clicks read the latest.
  const valueRef = useRef(value);

  useEffect(() => {
    if (!editing) { setLocal(value); valueRef.current = value; }
  }, [value, editing]);

  const commit = (raw) => {
    const v = clamp(Math.round(raw), min, max);
    valueRef.current = v;
    setLocal(v);
    onChange(v);
    notifyChange();
    return v;
  };

  const bump = (dir) => commit((Number(valueRef.current) || min) + dir * step);

  const field = (
    <div className={cn("stepper-field", className)}>
      <span className="stepper-field__label">{label}</span>
      <div className="stepper-field__controls">
        <button
          type="button"
          className="stepper-field__btn panel-tap"
          aria-label={`Decrease ${label}`}
          disabled={local <= min}
          onClick={() => bump(-1)}
        >
          <Minus className="size-3.5" />
        </button>
        <input
          type="text"
          inputMode="numeric"
          className="stepper-field__value"
          aria-label={label}
          value={local}
          onFocus={() => setEditing(true)}
          onChange={(e) => {
            const digits = e.target.value.replace(/[^\d]/g, "");
            setLocal(digits === "" ? "" : Number(digits));
          }}
          onBlur={() => {
            setEditing(false);
            commit(Number(local) || min);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
            if (e.key === "ArrowUp") { e.preventDefault(); bump(1); }
            if (e.key === "ArrowDown") { e.preventDefault(); bump(-1); }
          }}
        />
        <button
          type="button"
          className="stepper-field__btn panel-tap"
          aria-label={`Increase ${label}`}
          disabled={local >= max}
          onClick={() => bump(1)}
        >
          <Plus className="size-3.5" />
        </button>
      </div>
    </div>
  );

  return (
    <div className={PANEL_SETTING_PY}>
      <Tooltip>
        <TooltipTrigger asChild>{field}</TooltipTrigger>
        {hint ? (
          <TooltipContent side="left" className="max-w-[240px]">
            {hint}
          </TooltipContent>
        ) : null}
      </Tooltip>
    </div>
  );
}
