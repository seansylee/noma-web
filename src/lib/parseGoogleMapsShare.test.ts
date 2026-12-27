import { describe, expect, test } from "vitest";
import fixtures from "../../fixtures/google-maps-urls.json";
import { parseGoogleMapsShare } from "./parseGoogleMapsShare";

describe("parseGoogleMapsShare fixtures", () => {
  for (const fixture of fixtures) {
    test(`${fixture.category}: ${fixture.description}`, () => {
      expect(parseGoogleMapsShare(fixture.input)).toEqual(fixture.expected);
    });
  }
});

describe("parseGoogleMapsShare edge cases", () => {
  test("trims surrounding whitespace", () => {
    expect(parseGoogleMapsShare("  https://maps.app.goo.gl/abc123  \n")).toEqual({
      type: "place",
      url: "https://maps.app.goo.gl/abc123",
    });
  });

  test("strips trailing sentence punctuation from an inline URL", () => {
    expect(
      parseGoogleMapsShare("Check this out: https://maps.app.goo.gl/abc123."),
    ).toEqual({ type: "place", url: "https://maps.app.goo.gl/abc123" });
  });

  test("returns unsupported for an empty string", () => {
    expect(parseGoogleMapsShare("")).toEqual({ type: "unsupported", url: "" });
  });

  test("is case-insensitive on the host", () => {
    expect(parseGoogleMapsShare("https://MAPS.APP.GOO.GL/abc123")).toEqual({
      type: "place",
      url: "https://MAPS.APP.GOO.GL/abc123",
    });
  });

  test("picks the first URL when multiple are present", () => {
    expect(
      parseGoogleMapsShare(
        "https://maps.app.goo.gl/first and also https://maps.app.goo.gl/second",
      ),
    ).toEqual({ type: "place", url: "https://maps.app.goo.gl/first" });
  });
});
