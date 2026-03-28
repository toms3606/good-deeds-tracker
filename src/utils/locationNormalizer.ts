import type { NormalizedLocation } from "@/types/prospect";

const STATE_ABBREVIATIONS: Record<string, string> = {
  AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas",
  CA: "California", CO: "Colorado", CT: "Connecticut", DE: "Delaware",
  FL: "Florida", GA: "Georgia", HI: "Hawaii", ID: "Idaho",
  IL: "Illinois", IN: "Indiana", IA: "Iowa", KS: "Kansas",
  KY: "Kentucky", LA: "Louisiana", ME: "Maine", MD: "Maryland",
  MA: "Massachusetts", MI: "Michigan", MN: "Minnesota", MS: "Mississippi",
  MO: "Missouri", MT: "Montana", NE: "Nebraska", NV: "Nevada",
  NH: "New Hampshire", NJ: "New Jersey", NM: "New Mexico", NY: "New York",
  NC: "North Carolina", ND: "North Dakota", OH: "Ohio", OK: "Oklahoma",
  OR: "Oregon", PA: "Pennsylvania", RI: "Rhode Island", SC: "South Carolina",
  SD: "South Dakota", TN: "Tennessee", TX: "Texas", UT: "Utah",
  VT: "Vermont", VA: "Virginia", WA: "Washington", WV: "West Virginia",
  WI: "Wisconsin", WY: "Wyoming", DC: "District of Columbia",
};

const STATE_TO_ABBREV: Record<string, string> = Object.fromEntries(
  Object.entries(STATE_ABBREVIATIONS).map(([abbr, full]) => [full.toLowerCase(), abbr])
);

export function normalizeLocation(raw: string): NormalizedLocation {
  const parts = raw.split(",").map((p) => p.trim());

  let city = "";
  let state = "";
  let country = "US";

  if (parts.length >= 3) {
    city = parts[0];
    state = parts[1];
    country = parts[2];
  } else if (parts.length === 2) {
    city = parts[0];
    const second = parts[1].toUpperCase();
    if (STATE_ABBREVIATIONS[second] || STATE_TO_ABBREV[parts[1].toLowerCase()]) {
      state = STATE_ABBREVIATIONS[second] || parts[1];
      country = "US";
    } else {
      state = "";
      country = parts[1];
    }
  } else if (parts.length === 1) {
    city = parts[0];
  }

  // Expand state abbreviations
  if (state.length === 2 && STATE_ABBREVIATIONS[state.toUpperCase()]) {
    state = STATE_ABBREVIATIONS[state.toUpperCase()];
  }

  const formatted = [city, state, country].filter(Boolean).join(", ");

  return { city, state, country, formatted };
}

export function formatLocationForDisplay(loc: NormalizedLocation): string {
  return loc.formatted;
}
