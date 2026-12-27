---
version: 1
slug: "public-index-html"
primary_target: "public/index.html"
related_targets: []
---

# Homepage

Scope: the public page `public/index.html` and the project view. Mode: Persuade. The owner page keeps its layout.
Job: help a homeowner judge the work and ask for a visit; help a person with one job find it and ask for an estimate.

## Direction contract
- **THESIS:** One villa, three states, standing on one ground line: the old house, the design, the finished building. It refuses the contractor default of white text over a darkened photo, followed by rows of equal cards.
- **OWN-WORLD:** An architect's elevation sheet. Warm white, charcoal, concrete grey, and construction yellow in whole fields. Archivo, wide for titles and normal for text. A thick charcoal ground line that things stand on. Square corners, no shadows, no gradients.
- **STORY:** They built this, from that. They do the whole job, or only my job. I choose the service and ask for a visit.
- **FIRST VIEWPORT:** The title on one line across the page. Below, the finished villa large on the right. The before photo and the design image, smaller, stand at its left on the same ground line, captioned. The yellow "Request an estimate" sits above them.
- **FORM:** seed: none (pinned) "Premium architectural portfolio aesthetic. Strong editorial typography. Large, authentic project photography. Restrained industrial design language."
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

## Acceptance criteria
1. At 1440x900, 820x1180 and 390x844 the first screen shows the title, the main action and a real photo.
2. No sideways page scrolling at 360, 390, 768, 1024, 1440. No clipped heading.
3. All 27 services reachable from the drawing: choose a part of the work, then a service, then the form with it chosen. All old links work. No long list to read (owner feedback, 27 Dec 2026).
4. The page is at least 25% shorter than the first redesign (8932 px at 1440).
5. No equal-card grid, gradient, shadow or rounded box on the public page.
6. Text contrast at least 4.5:1, touch targets at least 44 px, everything usable by keyboard.
7. Main picture within 2.5 s on a slow phone connection, layout shift below 0.05.
8. All owner and enquiry checks still pass.
9. Every design image is labelled as one. No invented fact.
