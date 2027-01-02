"use client";

import dynamic from "next/dynamic";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Minus, Plus, RotateCcw } from "lucide-react";
import { Component, useEffect, useRef, useState, type ErrorInfo, type ReactNode } from "react";
import type { LocalizedProjectModel } from "@/data/project-models";
import type { ViewerControlsHandle } from "@/components/project-viewer-canvas";

const ProjectViewerCanvas = dynamic(
  () => import("@/components/project-viewer-canvas").then((module) => module.ProjectViewerCanvas),
  { ssr: false }
);

const rotateViewer = (...args: Parameters<typeof import("@/components/project-viewer-canvas").rotateViewer>) =>
  import("@/components/project-viewer-canvas").then(({ rotateViewer: rotate }) => rotate(...args));
const zoomViewer = (...args: Parameters<typeof import("@/components/project-viewer-canvas").zoomViewer>) =>
  import("@/components/project-viewer-canvas").then(({ zoomViewer: zoom }) => zoom(...args));

type Labels = {
  conceptLabel: string;
  projectLabel: string;
  loadAction: string;
  loading: string;
  unavailable: string;
  exterior: string;
  interior: string;
  floorLabel: string;
  floorOne: string;
  floorTwo: string;
  rotateLeft: string;
  rotateRight: string;
  tiltUp: string;
  tiltDown: string;
  zoomIn: string;
  zoomOut: string;
  resetView: string;
  startTour: string;
  stopTour: string;
  tourStatus: string;
  controlsTitle: string;
  controlsDescription: string;
  stillNotice: string;
  stillDescription: string;
  modelError: string;
};

type Props = {
  models: LocalizedProjectModel[];
  labels: Labels;
};

class ViewerErrorBoundary extends Component<
  { children: ReactNode; message: string; onError: () => void },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("The project model could not be rendered.", error, info);
    this.props.onError();
  }

  render() {
    return this.state.hasError ? (
      <p role="alert" className="p-6 text-sm leading-6 text-black/75">{this.props.message}</p>
    ) : (
      this.props.children
    );
  }
}

function ControlButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="motion-standard inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-black/15 bg-white text-black transition-colors hover:bg-[#1EA0EB]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1EA0EB]"
    >
      {children}
    </button>
  );
}

export function ProjectViewer({ models, labels }: Props) {
  const controlsRef = useRef<ViewerControlsHandle>(null);
  const [view, setView] = useState<"exterior" | "interior">("exterior");
  const [floor, setFloor] = useState(0);
  const [selectedModelId, setSelectedModelId] = useState(models[0]?.id ?? "");
  const [loaded, setLoaded] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);
  const [viewerError, setViewerError] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [staticMode, setStaticMode] = useState(false);
  const [tourPlaying, setTourPlaying] = useState(false);
  const [tourStop, setTourStop] = useState(0);
  const model = models.find((item) => item.id === selectedModelId);
  if (!model) throw new Error(`Unknown project model in the viewer manifest: ${selectedModelId}`);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMode = () => {
      const cores = navigator.hardwareConcurrency;
      setStaticMode(reducedMotion.matches || (cores > 0 && cores <= 4));
    };
    updateMode();
    reducedMotion.addEventListener("change", updateMode);
    return () => reducedMotion.removeEventListener("change", updateMode);
  }, []);

  useEffect(() => {
    if (!tourPlaying || staticMode) return;
    const stops = [
      { floor: 0, view: "exterior" as const },
      { floor: 0, view: "interior" as const },
      { floor: 1, view: "interior" as const },
      { floor: 1, view: "exterior" as const },
    ];
    const timer = window.setTimeout(
      () => {
        const nextIndex = (tourStop + 1) % stops.length;
        const stop = stops[nextIndex];
        if (stop) {
          setFloor(stop.floor);
          setView(stop.view);
          controlsRef.current?.target.set(0, stop.floor === 0 ? 1.7 : 4.9, 0);
          controlsRef.current?.update();
        }
        setTourStop(nextIndex);
      },
      4200
    );
    return () => window.clearTimeout(timer);
  }, [staticMode, tourPlaying, tourStop]);

  const resetView = () => {
    setTourPlaying(false);
    setTourStop(0);
    setView("exterior");
    setFloor(0);
    controlsRef.current?.reset();
  };

  const changeFloor = (nextFloor: number) => {
    setTourPlaying(false);
    setFloor(nextFloor);
    controlsRef.current?.target.set(0, nextFloor === 0 ? 1.7 : 4.9, 0);
    controlsRef.current?.update();
  };

  const changeView = (nextView: "exterior" | "interior") => {
    setTourPlaying(false);
    setView(nextView);
  };

  const rotationActions = {
    rotateLeft: () => void rotateViewer(controlsRef.current, Math.PI / 12, 0),
    rotateRight: () => void rotateViewer(controlsRef.current, -Math.PI / 12, 0),
    tiltUp: () => void rotateViewer(controlsRef.current, 0, Math.PI / 18),
    tiltDown: () => void rotateViewer(controlsRef.current, 0, -Math.PI / 18),
    zoomIn: () => void zoomViewer(controlsRef.current, 0.82),
    zoomOut: () => void zoomViewer(controlsRef.current, 1.22),
  };

  return (
    <section aria-label={labels.controlsTitle} className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
      <div className="overflow-hidden rounded-2xl border border-[#1EA0EB]/25 bg-white">
        <div className="flex flex-col gap-3 border-b border-black/10 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="site-eyebrow text-[#007E21]">{labels.controlsTitle}</p>
            <p className="mt-1 text-sm leading-6 text-black/70">{labels.controlsDescription}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {models.length > 1 ? (
              <label className="grid gap-1 text-xs font-semibold text-black">
                {labels.projectLabel}
                <select
                  value={selectedModelId}
                  onChange={(event) => {
                    setSelectedModelId(event.target.value);
                    setViewerError(false);
                    setCanvasReady(false);
                  }}
                  className="min-h-10 rounded-lg border border-black/20 bg-white px-3 text-sm font-medium"
                >
                  {models.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
                </select>
              </label>
            ) : (
              <span className="inline-flex min-h-9 w-fit items-center rounded-full border border-[#007E21]/20 bg-white px-3 py-1 text-xs font-semibold text-[#007E21]">
                {model.title}
              </span>
            )}
            <span className="inline-flex min-h-9 w-fit items-center rounded-full border border-[#007E21]/20 bg-white px-3 py-1 text-xs font-semibold text-[#007E21]">
              {labels.conceptLabel}
            </span>
          </div>
        </div>

        <div className="relative h-[360px] bg-[#e8e5dc] sm:h-[500px] lg:h-[620px]">
          {loaded && !viewerError ? (
            <>
              {!canvasReady && (
                <div role="status" className="absolute inset-0 z-10 grid place-items-center bg-[#e8e5dc] p-6 text-center text-sm text-black/70">
                  {labels.loading}
                </div>
              )}
              <ViewerErrorBoundary
                message={labels.modelError}
                onError={() => setViewerError(true)}
              >
                <ProjectViewerCanvas
                  key={model.id}
                  model={model}
                  floor={floor}
                  view={view}
                  autoRotate={tourPlaying}
                  staticMode={staticMode}
                  controlsRef={controlsRef}
                  description={labels.stillDescription}
                  onReady={() => setCanvasReady(true)}
                  onModelError={() => setViewerError(true)}
                />
              </ViewerErrorBoundary>
            </>
          ) : (
            <div className="grid h-full place-items-center p-6 text-center">
              <div className="max-w-md">
                <p className="text-lg font-semibold text-black">{labels.conceptLabel}</p>
                <p className="mt-2 text-sm leading-6 text-black/70">{labels.stillDescription}</p>
                {viewerError || unavailable ? (
                  <p role="alert" className="mt-4 text-sm leading-6 text-black/75">
                    {unavailable ? labels.unavailable : labels.modelError}
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (typeof window.WebGL2RenderingContext === "undefined") {
                        setUnavailable(true);
                        return;
                      }
                      setUnavailable(false);
                      setViewerError(false);
                      setCanvasReady(false);
                      setLoaded(true);
                    }}
                    className="motion-standard mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#FE7F2D] px-5 py-3 font-semibold text-black transition-colors hover:bg-[#f57220]"
                  >
                    {labels.loadAction}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="grid gap-5 border-t border-black/10 p-4 sm:p-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-semibold text-black">{labels.floorLabel}</span>
            {[
              { value: 0, label: labels.floorOne },
              ...(model.floorCount > 1 ? [{ value: 1, label: labels.floorTwo }] : []),
            ].map((item) => (
              <button
                key={item.value}
                type="button"
                aria-pressed={floor === item.value}
                onClick={() => changeFloor(item.value)}
                className={`motion-standard min-h-11 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1EA0EB] ${
                  floor === item.value
                    ? "border-[#007E21] bg-[#007E21] text-white"
                    : "border-black/15 bg-white text-black hover:bg-[#1EA0EB]/10"
                }`}
              >
                {item.label}
              </button>
            ))}
            <div role="group" aria-label={`${labels.controlsTitle}: ${labels.exterior} / ${labels.interior}`} className="flex gap-2 sm:ml-auto">
              {(["exterior", "interior"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={view === value}
                  onClick={() => changeView(value)}
                  className={`motion-standard min-h-11 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1EA0EB] ${
                    view === value
                      ? "border-[#007E21] bg-[#007E21] text-white"
                      : "border-black/15 bg-white text-black hover:bg-[#1EA0EB]/10"
                  }`}
                >
                  {labels[value]}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ControlButton label={labels.rotateLeft} onClick={rotationActions.rotateLeft}><ArrowLeft aria-hidden="true" className="h-4 w-4" /></ControlButton>
            <ControlButton label={labels.rotateRight} onClick={rotationActions.rotateRight}><ArrowRight aria-hidden="true" className="h-4 w-4" /></ControlButton>
            <ControlButton label={labels.tiltUp} onClick={rotationActions.tiltUp}><ArrowUp aria-hidden="true" className="h-4 w-4" /></ControlButton>
            <ControlButton label={labels.tiltDown} onClick={rotationActions.tiltDown}><ArrowDown aria-hidden="true" className="h-4 w-4" /></ControlButton>
            <span aria-hidden="true" className="mx-1 h-7 w-px bg-black/10" />
            <ControlButton label={labels.zoomIn} onClick={rotationActions.zoomIn}><Plus aria-hidden="true" className="h-4 w-4" /></ControlButton>
            <ControlButton label={labels.zoomOut} onClick={rotationActions.zoomOut}><Minus aria-hidden="true" className="h-4 w-4" /></ControlButton>
            <ControlButton label={labels.resetView} onClick={resetView}><RotateCcw aria-hidden="true" className="h-4 w-4" /></ControlButton>
            <button
              type="button"
              disabled={staticMode}
              aria-pressed={tourPlaying}
              onClick={() => {
                if (!tourPlaying) {
                  setTourStop(0);
                  setFloor(0);
                  setView("exterior");
                }
                setTourPlaying((playing) => !playing);
              }}
              className="motion-standard ml-auto inline-flex min-h-11 items-center justify-center rounded-lg border border-[#1EA0EB] px-4 py-2 text-sm font-semibold text-black transition-colors hover:bg-[#1EA0EB]/10 disabled:cursor-not-allowed disabled:opacity-55"
            >
              {tourPlaying ? labels.stopTour : labels.startTour}
            </button>
          </div>

          <p role="status" aria-live="polite" className="text-sm leading-6 text-black/70">
            {staticMode ? labels.stillNotice : tourPlaying ? labels.tourStatus : labels.stillDescription}
          </p>
        </div>
      </div>
    </section>
  );
}
