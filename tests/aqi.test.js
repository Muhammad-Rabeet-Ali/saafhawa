import { test, expect } from "vitest";
import { getAqiCategory } from "../src/utils/aqi";

test("aqi test", () => {
  expect(getAqiCategory(0).label).toBe("Good");
  expect(getAqiCategory(50).label).toBe("Good");
  expect(getAqiCategory(51).label).toBe("Moderate");
  expect(getAqiCategory(150).label).toBe("Sensitive");
  expect(getAqiCategory(151).label).toBe("Unhealthy");
  expect(getAqiCategory(999).label).toBe("Hazardous");
  expect(getAqiCategory(309).label).toBe("Hazardous");
  expect(getAqiCategory(427).label).toBe("Hazardous");
});
