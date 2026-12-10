---
name: de-slop-design
description: Use whenever Farhan asks to design, mock up, restyle, or "unslop" any UI, app screen, landing page, dashboard, poster, or visual, or says a design "looks AI". Diagnoses the specific tells that make a design look AI-generated, then rebuilds it with deliberate choices of palette, type, icons, imagery, and a named aesthetic. Run it before the first mockup of any design task, and again as a check before showing work.
---

# De-slop design

Slop is output made without considered decisions. AI-assisted work is not slop by default; work nobody made choices about is. This skill forces the choices.

Based on the UX Collective article "How to de-slopify your designs" (uxdesign.cc), plus tells Farhan has rejected in practice. The article's "Slop Tells" cheatsheet is an image; only the tells named in its text are confirmed from it, and the rest of the list below is extended from experience.

## Step 1: Diagnose before changing anything

Never accept or give vague feedback like "janky", "not modern", or "less vibecoded". Name each offending component. Check the design against this list and write down every hit.

Tells named in the article:
- Basic, default layouts (a centered stack of same-sized cards, a hero plus three feature boxes)
- Glassmorphism (frosted translucent panels, blur for its own sake)

Extended tells:
- Every block is a rounded card with the same radius and the same soft grey shadow
- Pill-shaped tags in a row under every title
- Gradient washes or purple and indigo used as decoration
- A tinted pastel page with white cards on top
- A small all-caps label above every heading
- Details strung together with middle dots
- A letter or icon in a rounded square as a stand-in logo or badge
- Emoji used as icons
- Default typeface (Inter, system font) with no display face and no type scale
- Dark navy plus gold, or near-black plus one neon accent, used because it "feels premium"
- Too many things on screen: stats, badges, and helper text that nobody asked for
- Arrows appended to button and link text
- Filler copy that could describe any product

## Step 2: Never one-shot

A single short prompt gives the generic average. Work in passes: diagnose, clean up, define the aesthetic, then build.

## Step 3: Clean up (Level 1)

Fix each diagnosed component one by one, then:
1. Remove elements that do not earn their place and lower the visual density.
2. Pick a deliberate palette and write it as named hex values (4 to 6). Coolors.co is a good source.
3. Pick a distinctive typeface from Google Fonts and name it. State weights and sizes.
4. Use one open-source icon set consistently. Lucide is the default for UI mockups.
5. Where it suits the subject, use real photos or graphics (for example Unsplash) for a human, analog feel. If no real image is available, leave a labeled picture slot, never a fake.
6. Point to specific resources by name. Without them the output falls back to generic styles.

## Step 4: Define the aesthetic (Level 2)

Commit to one nameable style and state it in a sentence before building.
- Use reference material: an image Farhan pastes, or a specific style described in words.
- Ground the style in the subject's own world (its objects, documents, materials, vernacular), not in a mood word.
- Playful projects can take retro or pixel-art looks. Professional ones can take a sleek, structured look. Digital, structured styles come out better than organic, hand-made ones.
- Do not copy another designer's or company's distinctive work. Use open-source libraries for guidance.

## Step 5: Design first for big projects (Level 3)

For a full site or product, the design comes before the build:
1. Gather inspiration (Dribbble, Mobbin) and ask Farhan for screenshots of things he likes.
2. Sketch rough wireframes, several structurally different options.
3. Build the chosen design frame by frame on a design canvas.
4. Use that finished design as the exact reference for the code.

One-off artifacts (a dashboard, a social visual, a side project) need Levels 1 and 2. A whole product or brand needs a design system so every screen draws on the same tokens.

## Step 6: Check before showing

Run the Step 1 list against the new design. If any tell is present, it must be a stated choice tied to the subject, or it comes out. Then remove one more element.

## How Farhan likes this run

- Show 3 to 5 directions that differ in idea, not just color, before any full build.
- Simple first glance, detail on demand.
- Tell him the concept and the tradeoff of each direction in a line or two.
- No em dashes in any copy.
