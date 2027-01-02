import { test, expect, describe } from "vitest";
import { getAqiCategory, getNext24Hours } from "../src/utils/aqi";
import { bestTimeToGoOut } from "../src/utils/aqi";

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

const hourly = {
  time: [
    "2027-01-01T00:00", "2027-01-01T01:00", "2027-01-01T02:00",
    "2027-01-01T03:00", "2027-01-01T04:00", "2027-01-01T05:00",
    "2027-01-01T06:00", "2027-01-01T07:00", "2027-01-01T08:00",
    "2027-01-01T09:00", "2027-01-01T10:00", "2027-01-01T11:00",
    "2027-01-01T12:00", "2027-01-01T13:00", "2027-01-01T14:00",
    "2027-01-01T15:00", "2027-01-01T16:00", "2027-01-01T17:00",
    "2027-01-01T18:00", "2027-01-01T19:00", "2027-01-01T20:00",
    "2027-01-01T21:00", "2027-01-01T22:00", "2027-01-01T23:00",
    "2027-01-02T00:00", "2027-01-02T01:00", "2027-01-02T02:00",
    "2027-01-02T03:00", "2027-01-02T04:00", "2027-01-02T05:00",
  ],
  us_aqi: [
    10, 20, 30, 40, 50, 60,
    70, 80, 90, 100, 110, 120,
    130, 140, 150, 160, 170, 180,
    190, 200, 210, 220, 230, 240,
    250, 260, 270, 280, 290, 300,
  ],
};
const Hourly = {
  time: [
    "2027-01-02T00:00",
    "2027-01-02T01:00",
    "2027-01-02T02:00",
  ],
  us_aqi: [350, 400, 380],
};

describe('getNext24Hours', ()=>{
  test('checking pure func', ()=>{
    const result = getNext24Hours(hourly, "2027-01-01T05:30");
    expect(result).toHaveLength(24);
    expect(result[0]).toEqual({ time: "2027-01-01T05:00", aqi: 60 })
  })

  test('checking pure func', ()=>{
    const result = getNext24Hours(hourly, "2099-01-01T00:00");
    expect(result).toHaveLength(24);
    expect(result[0]).toEqual({ time: "2027-01-01T00:00", aqi: 10 })
  })
  test('checking pure func', ()=>{
    const result = getNext24Hours(null, "2027-01-01T05:30");
    expect(result).toEqual([])
  })
});


describe("bestTimeToGoOut", ()=>{
  test('checking...', ()=>{
    const result = bestTimeToGoOut(hourly, 0, 12);
    expect(result).toEqual({ startTime: "2027-01-01T00:00", endTime: "2027-01-01T02:00", avgAqi: 15, isHazardous: false })
  })

  test('checking...', ()=>{
    const result = bestTimeToGoOut(Hourly, 0);
    expect(result.isHazardous).toBe(true);
  })

  test('checking...', ()=>{
    const result = bestTimeToGoOut(null, 0);
    expect(result).toBeNull();
  })
})