---
name: MBSC Constructions
description: An architect's elevation sheet, where every building stands on one ground line
colors:
  charcoal: "#191919"
  warm-white: "#f8f7f4"
  construction-yellow: "#f5b800"
  concrete: "#e8e6e1"
  soft-text: "#5a5854"
  error: "#a01b14"
typography:
  display:
    fontFamily: "Archivo, Segoe UI, Arial, sans-serif"
    fontSize: "clamp(39px, 6.55vw, 96px)"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.035em"
    fontVariation: "wdth 118"
  headline:
    fontFamily: "Archivo, Segoe UI, Arial, sans-serif"
    fontSize: "clamp(33px, 4.3vw, 62px)"
    fontWeight: 600
    lineHeight: 1.04
    letterSpacing: "-0.035em"
    fontVariation: "wdth 118"
  title:
    fontFamily: "Archivo, Segoe UI, Arial, sans-serif"
    fontSize: "clamp(23px, 2.1vw, 30px)"
    fontWeight: 600
    lineHeight: 1.15
    fontVariation: "wdth 112"
  body:
    fontFamily: "Archivo, Segoe UI, Arial, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.55
components:
  button-primary:
    backgroundColor: "{colors.construction-yellow}"
    textColor: "{colors.charcoal}"
    padding: "10px 26px"
    height: "52px"
  button-primary-hover:
    backgroundColor: "{colors.charcoal}"
    textColor: "#ffffff"
  service-row-hover:
    backgroundColor: "{colors.construction-yellow}"
    textColor: "{colors.charcoal}"
---

## Overview
The page reads like an architect's elevation sheet: pale paper, large titles, and buildings standing on a thick charcoal line. The photographs carry the colour. Everything else is charcoal on warm white, until yellow takes a whole field.

## Colors
Warm white is the page. Charcoal is text, the ground line, the process band and the footer. Yellow is for the main action, the selected or hovered service, and the whole contact section. Concrete grey is for the calculator and the owner page. On yellow, text is charcoal and the button turns charcoal.

## Typography
One family, Archivo, in two widths. Titles are wide (118%) at weight 600. Text and labels are normal width. The first title fits one line from 701 px up, and three lines on phones.

## Layout
Content is at most 1360 px wide with side margins of 4% (18 px at least). Pictures that belong together share a bottom edge, never a top edge. Sections use uneven columns (5 to 7, 4 to 8). The page has no boxes around content.

## Elevation & Depth
None. No shadows, gradients or blur. Depth comes from the photographs.

## Shapes
Square corners. The ground line is 6 to 10 px. Thin lines (1 px) separate rows in a list.

## Components
- **Ground line:** under every project picture and the three first pictures. In the drawing it becomes the earth.
- **Service row:** the whole row is one link to the form with that service chosen. It turns yellow on hover and focus.
- **Drawing label:** white, square, charcoal outline, 44 px high.
- **Stage buttons:** plain underlined words with a photo count, under a project.
- **Motion:** the three first pictures rise from the ground line once (0.8 s). Nothing else moves by itself.

## Do's and Don'ts
- Do let a real photograph be the largest thing in its section.
- Do write "Design image" or "Planning" on every render.
- Do show a photo no larger than its quality allows. The old-house photo is only 580 px wide.
- Don't put text over a photograph.
- Don't build rows of equal cards with an icon, a title and a text.
- Don't start photos moving on their own.

## Services: the drawing is the menu

The construction drawing holds the whole services section. Six choices move the picture to that part of the work; the short list beside it (under it on phones) opens one service at a time. The owner found a full list of services "like reading a PDF": keep it on one screen, and add to the picture before adding text. Without JavaScript every service is shown.

The site is always at work (owner request, 27 Dec 2026): `public/scene.js` moves every worker and machine at the same time, only while the drawing is on the screen, and holds still when the visitor's device asks for reduced motion. Nothing else on the page moves by itself except the opening photos and the project slides.

First screen (owner request, 27 Dec 2026): the working site fills it as the background, the headline stands in its sky and a short quote form at its side. The services take the form's place when a part of the work is chosen. The Villa 1 pictures follow below. The full form stays in the contact section; both use `send()` in site.js.
