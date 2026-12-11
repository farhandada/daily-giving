// Where a charity works. Regions come from Schedule F of its tax return
// (spending outside the US, by region). "United States" comes from our
// "local US need" cause tag, since a missing Schedule F only means no
// activity abroad over $10,000 was reported, not that the work is in the US.
export const REGIONS = [
  { key: "middle-east", label: "Middle East", hint: "Including Gaza, Syria, Yemen" },
  { key: "asia", label: "Asia", hint: "Including Pakistan, Bangladesh, Afghanistan" },
  { key: "africa", label: "Africa", hint: "Including Somalia, Sudan, Kenya" },
  { key: "us", label: "United States", hint: "Help close to home" },
  { key: "latin-america", label: "Latin America and the Caribbean", hint: "Including Haiti" },
  { key: "europe", label: "Europe", hint: "Including Bosnia, Ukraine" },
] as const;

export type RegionKey = (typeof REGIONS)[number]["key"];

export const regionLabel = (k: string) => REGIONS.find((r) => r.key === k)?.label ?? k;
