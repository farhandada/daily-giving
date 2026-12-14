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

// How the line under the button names each of those categories.
const KIND: Record<string, string> = {
  food: "Food and water",
  water: "Food and water",
  medical: "Health",
  orphans: "Orphan",
  education: "Education",
  refugees: "Refugee",
};

// The button stays short so it fits on one line and is seen without scrolling.
export const LAUNCHGOOD_LABEL = "Or give on LaunchGood";

// Says what the button opens, and that we do not grade it.
export const launchgoodNote = (tag: string | null) => `${tag && KIND[tag] ? `${KIND[tag]} campaigns` : "Crowdfunding campaigns"}. Not graded here.`;

export function launchgoodUrl(tag: string | null): string {
  const category = tag ? CATEGORY[tag] : undefined;
  return category ? `${DISCOVER}#!?f%5B%5D=category:${category}` : DISCOVER;
}
