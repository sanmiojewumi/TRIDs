export type CatalogPart = {
  name: string;
  source: string;
  kind: "manufacturer" | "merchant";
};

const MANUFACTURERS = [
  "Worcester Bosch",
  "Vaillant",
  "Ideal",
  "Baxi",
  "Glow-worm",
  "Viessmann",
  "Alpha",
  "Potterton",
  "Main",
  "Ariston",
  "Ferroli",
  "Intergas",
];

const BRAND_PARTS = [
  "diverter valve",
  "PCB",
  "fan",
  "pump",
  "gas valve",
  "ignition electrode",
  "heat exchanger",
  "expansion vessel",
  "pressure sensor",
  "flow sensor",
];

const MERCHANT_PARTS = [
  "Diverter valve",
  "Diverter valve cartridge",
  "Boiler PCB",
  "Boiler fan",
  "Boiler pump",
  "Grundfos pump",
  "Expansion vessel",
  "Pressure relief valve",
  "Gas valve",
  "Ignition electrode",
  "Flame sensing electrode",
  "Ignition lead",
  "Thermistor",
  "Flow sensor",
  "Pressure sensor",
  "Heat exchanger",
  "Filling loop",
  "Auto air vent",
  "Pressure gauge",
  "Motorised valve",
  "Two port valve",
  "Three port valve",
  "Room thermostat",
  "Programmer",
  "Condensate trap",
  "Condensate pump",
  "Flue elbow",
  "Flue seal",
  "Burner seal",
  "Spark generator",
  "Isolation valve",
  "Flexible hose",
  "Magnetic filter",
  "Scale reducer",
  "Radiator valve",
  "TRV head",
  "Immersion heater",
  "Cylinder thermostat",
  "Unvented discharge pipe",
  "Tundish",
];

export const PARTS_CATALOG: CatalogPart[] = [
  ...MERCHANT_PARTS.map((name) => ({ name, source: "Merchant", kind: "merchant" as const })),
  ...MANUFACTURERS.flatMap((source) => BRAND_PARTS.map((part) => ({ name: `${source} ${part}`, source, kind: "manufacturer" as const }))),
];

export function searchParts(query: string, limit = 8): CatalogPart[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return PARTS_CATALOG.filter((part) => part.kind === "merchant").slice(0, limit);
  return PARTS_CATALOG.filter((part) => part.name.toLowerCase().includes(needle) || part.source.toLowerCase().includes(needle)).slice(0, limit);
}

export function matchCatalogParts(spoken: string): string[] {
  const heard = spoken.toLowerCase();
  const hits = PARTS_CATALOG.filter((part) => heard.includes(part.name.toLowerCase())).sort((a, b) => b.name.length - a.name.length);
  const names: string[] = [];
  for (const hit of hits) {
    if (names.some((name) => name.toLowerCase().includes(hit.name.toLowerCase()) || hit.name.toLowerCase().includes(name.toLowerCase()))) continue;
    names.push(hit.name);
  }
  return names;
}
