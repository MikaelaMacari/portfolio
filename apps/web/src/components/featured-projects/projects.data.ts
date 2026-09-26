export type Project = {
  id: "pharmzenith" | "regionIntelligence";
  number: string;
  stack: string[];
  liveUrl: string;
};

export const PROJECTS: Project[] = [
  {
    id: "pharmzenith",
    number: "01",
    stack: ["Angular", "TypeScript"],
    liveUrl: "https://www.pharmzenith.com/",
  },
  {
    id: "regionIntelligence",
    number: "02",
    stack: ["Angular", "TypeScript", "NestJS", "Prisma", "PostgreSQL"],
    liveUrl: "/region-intelligence",
  },
];
