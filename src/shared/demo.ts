import { projects } from "@/shared/data";
import type { Project } from "@/shared/data";
import type { ProjectState } from "@/shared/store";

/** The demo project in a given state (one demo project per state). */
export const projectInState = (state: ProjectState): Project =>
  // Every state has its demo project in data/projects.json.
  projects.find((project) => project.state === state) ?? projects[0]!;

/** The points the client shares in the « Shared link » flow. */
export const SHARED_DEMO_IDS: string[] = [];
