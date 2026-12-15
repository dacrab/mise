import { describe, expect, it } from "vitest";
import { recipeStats } from "@/lib/recipe";

describe("recipeStats", () => {
  it("returns no stats when timing and servings are missing", () => {
    expect(recipeStats({})).toEqual([]);
  });

  it("includes prep, cook, total, servings, and difficulty", () => {
    const stats = recipeStats({ prepTime: 10, cookTime: 20, servings: 4, difficulty: "Easy" });
    expect(stats.map(({ label, value }) => [label, value])).toEqual([
      ["Prep", "10 min"],
      ["Cook", "20 min"],
      ["Total", "30 min"],
      ["Serves", "4"],
      ["Level", "Easy"],
    ]);
  });

  it("omits total time when prep and cook are zero", () => {
    expect(recipeStats({ prepTime: 0, cookTime: 0 }).map((stat) => stat.label)).toEqual(["Prep", "Cook"]);
  });
});
