import { useEffect, useState } from "react";
import { ExportBar } from "@/panel/components/ExportBar";
import { ShaderSelect } from "@/panel/components/ShaderSelect";
import { SlidingSegmentList } from "@/panel/components/SlidingSegmentList";
import { Tabs, TabsContent, TabsTrigger } from "@/panel/components/ui/tabs";
import { usePanel } from "@/panel/PanelContext";
import { getShader } from "@/shaders/registry";
import { cn } from "@/panel/lib/utils";

export function DesignSidebar() {
  const { params, notifyChange } = usePanel();
  const activeShaderId = params.shader || "warp";
  const shaderDef = getShader(activeShaderId);
  const sections = shaderDef.sections;

  const [section, setSection] = useState(sections[0].id);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    requestAnimationFrame(() => setReady(true));
  }, []);

  // Each shader has its own tab set — reset to the first when switching.
  useEffect(() => {
    setSection(sections[0].id);
  }, [activeShaderId]); // eslint-disable-line react-hooks/exhaustive-deps

  const activeSection = sections.some((s) => s.id === section)
    ? section
    : sections[0].id;
  const art = sections.map((s) => s.art);

  const selectShader = (id) => {
    params.shader = id;
    notifyChange();
  };

  return (
    <div className={cn("flex h-full flex-col", ready && "panel--ready")}>
      <header
        className="panel-stagger px-5 pb-3 pt-5"
        style={{ "--stagger-index": 0 }}
      >
        <h1 className="type-display">Warp Shader</h1>
        <ShaderSelect
          value={activeShaderId}
          onChange={selectShader}
          className="mt-3"
        />
      </header>

      <Tabs
        value={activeSection}
        onValueChange={setSection}
        className={cn(
          "panel-stagger flex min-h-0 flex-1 flex-col gap-0",
          "data-[orientation=horizontal]:flex-col"
        )}
        style={{ "--stagger-index": 1 }}
      >
        <div className="border-b border-border px-5 py-3">
          <SlidingSegmentList
            key={activeShaderId}
            activeValue={activeSection}
            art={art}
            className="grid w-full"
            style={{
              gridTemplateColumns: `repeat(${sections.length}, minmax(0, 1fr))`,
            }}
          >
            {sections.map((s) => (
              <TabsTrigger key={s.id} value={s.id}>
                {s.label}
              </TabsTrigger>
            ))}
          </SlidingSegmentList>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-4 pt-3">
          {sections.map((s) => (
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
