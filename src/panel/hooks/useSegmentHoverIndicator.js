import { useCallback, useRef, useState } from "react";

/**
 * Tracks the segment trigger currently under the pointer so a hover highlight
 * (and an optional illustration pop-up) can follow the cursor across the track.
 *
 * Mirrors the active-pill approach in useSlidingSegmentIndicator: when the
 * highlight first appears it SNAPS to position (no horizontal slide-in), then
 * slides smoothly between tabs on subsequent moves. `snap` is true only on the
 * frame the pointer enters the track; the consumer disables the left/width
 * transition while it is set.
 *
 * @param {React.RefObject<HTMLElement | null>} listRef
 */
export function useSegmentHoverIndicator(listRef) {
  const [hover, setHover] = useState({
    left: 0,
    width: 0,
    center: 0,
    index: -1,
    visible: false,
    snap: true,
  });

  // Tracks whether the highlight was visible on the previous pointer event so
  // we can snap on entry and slide afterwards.
  const wasVisibleRef = useRef(false);

  const measure = useCallback(
    (target) => {
      const list = listRef.current;
      if (!list || !target?.closest) return;

      const trigger = target.closest('[data-slot="tabs-trigger"]');
      if (!trigger || !list.contains(trigger)) return;

      const triggers = Array.from(
        list.querySelectorAll('[data-slot="tabs-trigger"]')
      );
      const index = triggers.indexOf(trigger);
      if (index === -1) return;

      const left = trigger.offsetLeft;
      const width = trigger.offsetWidth;
      const snap = !wasVisibleRef.current;
      wasVisibleRef.current = true;

      setHover((prev) => {
        if (prev.visible && prev.index === index) return prev;
        return { left, width, center: left + width / 2, index, visible: true, snap };
      });
    },
    [listRef]
  );

  const onPointerMove = useCallback(
    (e) => {
      if (e.pointerType === "touch") return;
      measure(e.target);
    },
    [measure]
  );

  const onPointerLeave = useCallback((e) => {
    if (e.pointerType === "touch") return;
    wasVisibleRef.current = false;
    setHover((prev) => ({ ...prev, visible: false, index: -1 }));
  }, []);

  return { hover, handlers: { onPointerMove, onPointerLeave } };
}
