export type ProjectModel = {
  id: string;
  title: { en: string; fr: string };
  // Use named GLB groups: Exterior/Shell/Roof, Interior, and Floor1/Floor2.
  modelPath: string | null;
  floorCount: number;
};

export type LocalizedProjectModel = Omit<ProjectModel, "title"> & { title: string };

export const PROJECT_MODELS: ProjectModel[] = [
  {
    id: "illustrative-concept",
    title: {
      en: "Illustrative concept",
      fr: "Concept illustratif",
    },
    modelPath: null,
    floorCount: 2,
  },
];
