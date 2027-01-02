"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Component, useEffect, useRef, useState, type ErrorInfo, type ReactNode } from "react";
import type { HomepageSceneStage } from "@/lib/homepage-scene";

const BuildingScene = dynamic(
  () => import("@/components/homepage-building-scene").then((module) => module.HomepageBuildingScene),
  { ssr: false }
);

type Props = {
  eyebrow: string;
  title: string;
  description: string;
  loadAction: string;
  loadingLabel: string;
  unavailableMessage: string;
  staticNotice: string;
  focusLabel: string;
  instructions: string;
  viewerAction: string;
  stages: HomepageSceneStage[];
};

class SceneErrorBoundary extends Component<
  { children: ReactNode; fallback: string; onError: () => void },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("The homepage 3D scene failed to render.", error, info);
    this.props.onError();
  }

  render() {
    return this.state.hasError ? (
      <p role="alert" className="p-6 text-sm leading-6 text-black/75">{this.props.fallback}</p>
    ) : (
      this.props.children
    );
  }
}

function supportsWebGL() {
  return typeof window.WebGL2RenderingContext !== "undefined";
}

export function HomepageSiteScene({
  eyebrow,
  title,
  description,
  loadAction,
  loadingLabel,
  unavailableMessage,
  staticNotice,
  focusLabel,
  instructions,
  viewerAction,
  stages,
}: Props) {
  const stageListRef = useRef<HTMLOListElement>(null);
  const [activeStage, setActiveStage] = useState(0);
  const [sceneStarted, setSceneStarted] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);
  const [sceneError, setSceneError] = useState(false);
  const [sceneUnavailable, setSceneUnavailable] = useState(false);
  const [staticMode, setStaticMode] = useState(false);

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
    if (staticMode || !stageListRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visibleStages = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (left, right) =>
              Math.abs(left.boundingClientRect.top - window.innerHeight * 0.45) -
              Math.abs(right.boundingClientRect.top - window.innerHeight * 0.45)
          );
        const nearestStage = visibleStages[0]?.target;
        const nextStage = nearestStage?.getAttribute("data-site-stage-index");
        if (nextStage !== null && nextStage !== undefined) setActiveStage(Number(nextStage));
      },
      { rootMargin: "-40% 0px -40% 0px", threshold: 0 }
    );
    stageListRef.current.querySelectorAll("[data-site-stage-index]").forEach((stage) => observer.observe(stage));
    return () => observer.disconnect();
  }, [staticMode, stages.length]);

  const handleLoadScene = () => {
    setSceneUnavailable(false);
    if (!supportsWebGL()) {
      setSceneUnavailable(true);
      return;
    }
    setSceneError(false);
    setCanvasReady(false);
    setSceneStarted(true);
  };

  return (
    <section id="site-journey" aria-labelledby="site-scene-title" className="border-y border-black/10 bg-white py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <header className="mb-8 max-w-3xl">
          <p className="site-eyebrow text-[#007E21]">{eyebrow}</p>
          <h2 id="site-scene-title" className="mt-3 text-3xl font-bold leading-tight text-black sm:text-4xl">
            {title}
          </h2>
          <p className="mt-4 text-base leading-7 text-black/70">{description}</p>
        </header>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12">
          <ol ref={stageListRef} className="order-2 min-w-0 divide-y divide-black/10 lg:order-1">
            {stages.map((stage, index) => (
              <li key={stage.title} data-site-stage-index={index} className="min-w-0 py-4 first:pt-0">
                <button
                  type="button"
                  aria-pressed={activeStage === index}
                  onClick={() => setActiveStage(index)}
                  className={`grid w-full min-w-0 grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3 rounded-lg p-3 text-left transition-colors motion-standard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1EA0EB] ${
                    activeStage === index ? "bg-[#1EA0EB]/10" : "hover:bg-gray-50"
                  }`}
                >
                  <span aria-hidden="true" className="pt-0.5 text-sm font-semibold tabular-nums text-[#007E21]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold leading-6 text-black">{stage.title}</span>
                    <span className="mt-1 block text-sm leading-6 text-black/70">{stage.description}</span>
                  </span>
                </button>
                <ul className="ml-[3.25rem] mt-2 flex flex-wrap gap-x-5 gap-y-2">
                  {stage.links.map((link) => (
                    <li key={`${link.href}-${link.label}`}>
                      <Link
                        href={link.href}
                        className="motion-standard inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-black underline decoration-[#1EA0EB] underline-offset-4 transition-colors hover:text-[#007E21]"
                      >
                        {link.label}
                        <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 text-[#1EA0EB]" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>

          <div className="order-1 lg:sticky lg:top-24 lg:order-2">
            <div className="overflow-hidden rounded-2xl border border-[#1EA0EB]/25 bg-gray-50">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/10 bg-white px-4 py-3 sm:px-5">
                <p className="site-eyebrow text-[#007E21]">{eyebrow}</p>
                <p className="text-sm font-medium text-black/70">
                  {focusLabel}: {stages[activeStage]?.title}
                </p>
              </div>

              {sceneStarted && !sceneError ? (
                <div className="relative h-[300px] sm:h-[380px] lg:h-[460px]">
                  {!canvasReady && (
                    <div role="status" className="absolute inset-0 z-10 grid place-items-center bg-gray-50 p-6 text-center text-sm text-black/70">
                      {loadingLabel}
                    </div>
                  )}
                  <SceneErrorBoundary
                    fallback={unavailableMessage}
                    onError={() => setSceneError(true)}
                  >
                    <BuildingScene
                      activeStage={activeStage}
                      staticMode={staticMode}
                      onSelectStage={setActiveStage}
                      onReady={() => setCanvasReady(true)}
                      description={`${title}: ${stages[activeStage]?.title}`}
                    />
                  </SceneErrorBoundary>
                </div>
              ) : (
                <div className="grid min-h-[300px] place-items-center bg-[#1EA0EB]/5 p-6 text-center sm:min-h-[380px] lg:min-h-[460px]">
                  <div className="max-w-sm">
                    <p className="text-base font-semibold text-black">{stages[activeStage]?.title}</p>
                    <p className="mt-2 text-sm leading-6 text-black/70">{stages[activeStage]?.description}</p>
                    {sceneUnavailable || sceneError ? (
                      <p role="alert" className="mt-4 text-sm leading-6 text-black/75">{unavailableMessage}</p>
                    ) : (
                      <button
                        type="button"
                        onClick={handleLoadScene}
                        className="motion-standard mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#FE7F2D] px-5 py-3 font-semibold text-black transition-colors hover:bg-[#f57220]"
                      >
                        {loadAction}
                        <ArrowRight aria-hidden="true" className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              )}

              <p className="border-t border-black/10 bg-white px-4 py-3 text-sm leading-6 text-black/70 sm:px-5">
                {staticMode ? staticNotice : instructions}
              </p>
              <div className="border-t border-black/10 bg-white px-4 py-3 sm:px-5">
                <Link
                  href="/experience"
                  className="motion-standard inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-black underline decoration-[#1EA0EB] underline-offset-4 transition-colors hover:text-[#007E21]"
                >
                  {viewerAction}
                  <ArrowRight aria-hidden="true" className="h-4 w-4 text-[#1EA0EB]" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
