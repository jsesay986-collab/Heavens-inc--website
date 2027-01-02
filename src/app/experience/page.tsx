import { getLocale, getTranslations } from "next-intl/server";
import { PageHeading } from "@/components/page-heading";
import { ProjectViewer } from "@/components/project-viewer";
import { PROJECT_MODELS } from "@/data/project-models";

export default async function ExperiencePage() {
  const t = await getTranslations("publicSite.viewer");
  const locale = await getLocale();
  if (PROJECT_MODELS.length === 0) throw new Error("The project viewer needs at least one model in its manifest.");
  const models = PROJECT_MODELS.map((model) => ({ ...model, title: model.title[locale as "en" | "fr"] }));

  return (
    <>
      <PageHeading eyebrow={t("eyebrow")} title={t("title")} description={t("description")} />
      <ProjectViewer
        models={models}
        labels={{
          conceptLabel: t("conceptLabel"),
          projectLabel: t("projectLabel"),
          loadAction: t("loadAction"),
          loading: t("loading"),
          unavailable: t("unavailable"),
          exterior: t("exterior"),
          interior: t("interior"),
          floorLabel: t("floorLabel"),
          floorOne: t("floorOne"),
          floorTwo: t("floorTwo"),
          rotateLeft: t("rotateLeft"),
          rotateRight: t("rotateRight"),
          tiltUp: t("tiltUp"),
          tiltDown: t("tiltDown"),
          zoomIn: t("zoomIn"),
          zoomOut: t("zoomOut"),
          resetView: t("resetView"),
          startTour: t("startTour"),
          stopTour: t("stopTour"),
          tourStatus: t("tourStatus"),
          controlsTitle: t("controlsTitle"),
          controlsDescription: t("controlsDescription"),
          stillNotice: t("stillNotice"),
          stillDescription: t("stillDescription"),
          modelError: t("modelError"),
        }}
      />
    </>
  );
}
