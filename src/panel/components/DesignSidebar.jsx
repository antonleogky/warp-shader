import { useEffect, useState } from "react";
import { BackgroundSection } from "@/panel/components/sections/BackgroundSection";
import { MotionSection } from "@/panel/components/sections/MotionSection";
import { ShapeSection } from "@/panel/components/sections/ShapeSection";
import { ColorSection } from "@/panel/components/sections/ColorSection";
import { FrameSection } from "@/panel/components/sections/FrameSection";
import { ExportBar } from "@/panel/components/ExportBar";
import { SlidingSegmentList } from "@/panel/components/SlidingSegmentList";
import { SECTION_ART } from "@/panel/components/SectionArt";
import { Tabs, TabsContent, TabsTrigger } from "@/panel/components/ui/tabs";
import { cn } from "@/panel/lib/utils";

const SECTIONS = [
  { id: "background", label: "Bg", Panel: BackgroundSection },
  { id: "color", label: "Color", Panel: ColorSection },
  { id: "motion", label: "Motion", Panel: MotionSection },
  { id: "shape", label: "Shape", Panel: ShapeSection },
  { id: "frame", label: "Frame", Panel: FrameSection },
];

export function DesignSidebar() {
  const [section, setSection] = useState("background");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    requestAnimationFrame(() => setReady(true));
  }, []);

  return (
    <div className={cn("flex h-full flex-col", ready && "panel--ready")}>
      <header
        className="panel-stagger px-5 pb-3 pt-5"
        style={{ "--stagger-index": 0 }}
      >
        <h1 className="type-display">Warp Shader</h1>
      </header>

      <Tabs
        value={section}
        defaultValue="background"
        onValueChange={setSection}
        className={cn(
          "panel-stagger flex min-h-0 flex-1 flex-col gap-0",
          "data-[orientation=horizontal]:flex-col"
        )}
        style={{ "--stagger-index": 1 }}
      >
        <div className="border-b border-border px-5 py-3">
          <SlidingSegmentList
            activeValue={section}
            art={SECTION_ART}
            className="grid w-full"
            style={{
              gridTemplateColumns: `repeat(${SECTIONS.length}, minmax(0, 1fr))`,
            }}
          >
            {SECTIONS.map((s) => (
              <TabsTrigger key={s.id} value={s.id}>
                {s.label}
              </TabsTrigger>
            ))}
          </SlidingSegmentList>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-4 pt-3">
          {SECTIONS.map((s) => (
            <TabsContent
              key={s.id}
              value={s.id}
              className="panel-section-in mt-0 outline-none"
            >
              <s.Panel sectionId={s.id} />
            </TabsContent>
          ))}
        </div>
      </Tabs>

      <div className="panel-stagger shrink-0" style={{ "--stagger-index": 2 }}>
        <ExportBar />
      </div>
    </div>
  );
}
