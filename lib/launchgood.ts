// A second way to give: campaigns on LaunchGood, the crowdfunding site.
// We link to LaunchGood's own page for a cause and nothing more. No campaign
// names or amounts are shown here, and LaunchGood campaigns are not graded.
// A gift confirmed there is saved under this id instead of a charity's.
export const LAUNCHGOOD_ID = "launchgood";
export const LAUNCHGOOD_NAME = "a LaunchGood campaign";

const DISCOVER = "https://www.launchgood.com/discover";

// Our cause tags mapped to LaunchGood's categories, as its Discover page
// names them in the address (checked by hand on Dec 13, 2026). A cause with
// no matching category opens Discover with nothing picked.
const CATEGORY: Record<string, string> = {
  food: "food-water,food",
  water: "food-water,food",
  medical: "health",
  orphans: "orphans",
  education: "education",
  refugees: "refugee",
};

// How the button names each of those categories.
const KIND: Record<string, string> = {
  food: "a food and water",
  water: "a food and water",
  medical: "a health",
  orphans: "an orphan",
  education: "an education",
  refugees: "a refugee",
};

export const launchgoodLabel = (tag: string | null) => `Or give to ${(tag && KIND[tag]) || "a"} campaign on LaunchGood`;

export function launchgoodUrl(tag: string | null): string {
  const category = tag ? CATEGORY[tag] : undefined;
  return category ? `${DISCOVER}#!?f%5B%5D=category:${category}` : DISCOVER;
}
