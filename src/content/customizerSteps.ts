import { customizer } from "./sections/customizer";

export function withStitchFinishStep(override: unknown) {
  if (!override || typeof override !== "object" || !("steps" in override)) return override;
  const { steps } = override;
  if (!Array.isArray(steps) || steps.length !== 6) return override;
  return { ...override, steps: [...steps.slice(0, 5), customizer.steps[5], steps[5]] };
}
