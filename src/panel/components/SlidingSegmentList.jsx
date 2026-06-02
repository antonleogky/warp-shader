import { useRef } from "react";
import { TabsList } from "@/panel/components/ui/tabs";
import { useSlidingSegmentIndicator } from "@/panel/hooks/useSlidingSegmentIndicator";
import { useSegmentHoverIndicator } from "@/panel/hooks/useSegmentHoverIndicator";
import { cn } from "@/panel/lib/utils";

/**
 * Segment track with a sliding pill indicator (iOS-style).
 *
 * On pointer hover a translucent highlight follows the cursor across the
 * segments (independent of the active pill). When an `art` array is supplied,
 * the matching illustration pops up above the hovered segment.
 *
 * @param {object} props
 * @param {React.ReactNode[]} [props.art] - One illustration per trigger, in
 *   the same order as `children`. Omit for a plain hover highlight.
 */
export function SlidingSegmentList({
  activeValue,
  className,
  style,
  children,
  art,
  ...props
}) {
  const listRef = useRef(null);
  const indicator = useSlidingSegmentIndicator(listRef, activeValue);
  const { hover, handlers } = useSegmentHoverIndicator(listRef);

  const artNode =
    art && hover.index >= 0 && hover.index < art.length
      ? art[hover.index]
      : null;
  const showArt = Boolean(art) && hover.visible && artNode != null;

  return (
    <div className="segment-hover-wrap relative w-full">
      {art ? (
        <div
          aria-hidden
          className="segment-art-pop"
          data-visible={showArt ? "" : undefined}
          style={{
            left: hover.center,
            // Snap horizontally on entry; slide between tabs afterward.
            transition: hover.snap ? "opacity 180ms var(--ease-out)" : undefined,
          }}
        >
          {/* keyed by index so the card re-plays its pop-in per tab */}
          <div key={hover.index} className="segment-art-card">
            {artNode}
          </div>
        </div>
      ) : null}

      <TabsList
        ref={listRef}
        variant="segment"
        data-sliding-segment=""
        className={cn("relative", className)}
        style={style}
        {...handlers}
        {...props}
      >
        {/* Hover highlight — follows the cursor, sits behind the active pill. */}
        <span
          aria-hidden
          className="segment-hover-indicator pointer-events-none absolute top-1 bottom-1 rounded-full"
          style={{
            left: hover.left,
            width: hover.width,
            opacity: hover.visible ? 1 : 0,
            transition: hover.snap
              ? "opacity var(--duration-fast) var(--ease-out)"
              : undefined,
          }}
        />

        {/* Active pill. */}
        <span
          aria-hidden
          className="segment-slide-indicator pointer-events-none absolute top-1 bottom-1 rounded-full bg-background shadow-sm"
          style={{
            left: indicator.left,
            width: indicator.width,
            opacity: indicator.ready ? 1 : 0,
            // Suppress all transitions on first mount/remount so the pill
            // snaps to position instantly. CSS transitions re-enable one
            // frame later (see useSlidingSegmentIndicator).
            transition: indicator.skipTransition ? "none" : undefined,
          }}
        />
        {children}
      </TabsList>
    </div>
  );
}
