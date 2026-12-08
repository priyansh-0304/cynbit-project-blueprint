import { describe, expect, it } from "vitest";
import { generateBlueprint, type BlueprintInput } from "./engine";

const base: BlueprintInput = {
  service: "software",
  goal: "launch",
  companySize: "11-50",
  budget: "50k-2L",
  timeline: "standard",
  details: "We need a customer portal with billing and role-based access for our clients.",
};

describe("generateBlueprint", () => {
  it("returns a complete blueprint for a standard software project", () => {
    const b = generateBlueprint(base);
    expect(b.serviceLabel).toBe("Custom Software Development");
    expect(b.complexityScore).toBeGreaterThan(30);
    expect(b.complexityScore).toBeLessThanOrEqual(100);
    expect(b.estimatedWeeks.min).toBeLessThan(b.estimatedWeeks.max);
    expect(b.phases).toHaveLength(6);
    expect(b.phases.every((p) => p.weeks >= 1 && p.deliverables.length > 0)).toBe(true);
    expect(b.recommendedStack.length).toBeGreaterThan(0);
    expect(b.discoveryAgenda.length).toBeGreaterThan(0);
  });

  it("is deterministic — same input, same output", () => {
    expect(generateBlueprint(base)).toEqual(generateBlueprint(base));
  });

  it("scores larger, urgent, higher-budget AI projects above small flexible ones", () => {
    const big = generateBlueprint({
      ...base,
      service: "ai-automation",
      companySize: "200+",
      budget: "5L+",
      timeline: "urgent",
    });
    const small = generateBlueprint({
      ...base,
      service: "seo",
      companySize: "1-10",
      budget: "under-50k",
      timeline: "flexible",
      details: "Short project details here ok.",
    });
    expect(big.complexityScore).toBeGreaterThan(small.complexityScore);
    expect(big.tier).toBe("Enterprise");
    expect(big.priority).toBe("High");
    expect(small.tier).toBe("Starter");
  });

  it("shrinks the timeline for urgent projects and extends it for flexible ones", () => {
    const urgent = generateBlueprint({ ...base, timeline: "urgent" });
    const flexible = generateBlueprint({ ...base, timeline: "flexible" });
    expect(urgent.estimatedWeeks.max).toBeLessThan(flexible.estimatedWeeks.max);
  });

  it("clamps complexity to 1–100 even with extreme input", () => {
    const b = generateBlueprint({
      ...base,
      service: "ai-automation",
      companySize: "200+",
      budget: "5L+",
      timeline: "urgent",
      details: "x".repeat(2000),
    });
    expect(b.complexityScore).toBeLessThanOrEqual(100);
    expect(b.complexityScore).toBeGreaterThanOrEqual(1);
  });
});
