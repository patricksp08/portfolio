import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

type EvalCase = {
  id: string;
  lang: string;
  question: string;
  expect: string;
  must_refuse: boolean;
};

const cases = JSON.parse(
  readFileSync(new URL("../../../evals/perguntas.json", import.meta.url), "utf8"),
) as EvalCase[];

describe("eval set", () => {
  it("has between 15 and 20 questions, including refusals", () => {
    expect(cases.length).toBeGreaterThanOrEqual(15);
    expect(cases.length).toBeLessThanOrEqual(20);
    expect(new Set(cases.map((item) => item.id)).size).toBe(cases.length);
    expect(cases.filter((item) => item.must_refuse).length).toBeGreaterThanOrEqual(3);
    for (const item of cases) {
      expect(item.question.length).toBeGreaterThan(0);
      expect(item.question.length).toBeLessThanOrEqual(500);
      expect(item.expect.length).toBeGreaterThan(0);
      expect(["pt", "en"]).toContain(item.lang);
    }
  });
});
