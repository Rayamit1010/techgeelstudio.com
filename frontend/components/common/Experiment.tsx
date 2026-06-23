"use client";
import { useEffect, useState, type ReactNode } from "react";
import { getVariant } from "@/lib/experiments";
import { trackExperimentView } from "@/lib/analytics";

/**
 * useExperiment — returns the assigned variant for this visitor.
 *
 * Returns variants[0] (the control) on the server and the first client paint to
 * avoid a hydration mismatch, then swaps to the real variant on mount and fires
 * the `experiment_view` exposure event once per session.
 */
export function useExperiment(experiment: string, variants: readonly string[]): string {
  const [variant, setVariant] = useState<string>(variants[0]);

  useEffect(() => {
    const v = getVariant(experiment, variants);
    setVariant(v);

    // Fire exposure once per session per experiment.
    try {
      const key = `tgs_exp_${experiment}`;
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, v);
        trackExperimentView(experiment, v);
      }
    } catch {
      trackExperimentView(experiment, v);
    }
    // variants is a stable literal at the call site; intentionally not a dep.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [experiment]);

  return variant;
}

/**
 * <Experiment> — render-map convenience wrapper.
 * <Experiment name="hero_primary_cta" variants={{ control: <A/>, v1: <B/> }} />
 */
export function Experiment({
  name,
  variants,
}: {
  name: string;
  variants: Record<string, ReactNode>;
}) {
  const keys = Object.keys(variants);
  const v = useExperiment(name, keys);
  return <>{variants[v] ?? variants[keys[0]]}</>;
}
