# Editor jobs research: who hires a dithered-background editor, and for what

Method: product pages, docs and listings fetched 2026-11-04. Direct user voice (Reddit, HN, X, YouTube) was NOT retrievable via search; "who/why" is mostly read off vendor positioning and is marked **[inference]** where I extrapolate. Treat priorities as hypotheses.

## Summary (top 5)
1. The dominant job is "a good-looking background asset, fast": web/hero backgrounds and static design assets. Vendors say so directly: Haikei lists "product showcases to social media banners, pitch decks, blog posts, posters" ([Haikei](https://haikei.app/blog/welcome-to-haikei/)); Framer's dither component sells "depth, texture, and motion" for web experiences ([Framer](https://www.framer.com/marketplace/components/animated-dither/)).
2. The proven control model is "pick a generator or preset, hit randomize, nudge a few things, export". Haikei's dice stays within sidebar settings ([Haikei](https://haikei.app/blog/welcome-to-haikei/)); mesh tools randomize on a button or spacebar ([InstantGradient review](https://instantgradient.com/blog/mesh_gradient_generator_review)).
3. Simple tools win on speed; advanced tools get called out as confusing or dated, and the middle ground is thin ([InstantGradient review](https://instantgradient.com/blog/mesh_gradient_generator_review)). Dither Boy answers slider overload with locking swatches/adjustments and randomizing the rest ([Digital Production](https://digitalproduction.com/2026/03/18/dither-boy-6-0-brings-animation-and-video-polish/)).
4. Output format decides the tool: devs want code/embeds, designers want PNG/SVG, creators want video. Unicorn Studio offers image, video up to 4K, embed, JSON code ([Unicorn docs](https://unicorn.studio/docs/getting-started/)); Paper Shaders is React/npm ([npm](https://www.npmjs.com/package/@paper-design/shaders-react)). Our "copy React" + PNG covers dev + still jobs; video/GIF loop is the visible gap.
5. Text is mostly absent from the generators and handled downstream (Figma/Canva). Only layer-based editors (Unicorn) include text, with Google/custom fonts ([Unicorn docs](https://unicorn.studio/docs/getting-started/)). Owner's text requirement is therefore a differentiator, not table stakes.

## Tools verified to exist
- Paper Shaders: dithering (7 pattern sources, 2x2 to 8x8 and random), mesh gradient, heatmap, halftone; React + vanilla; license sources conflict, check before copying ([docs](https://www.mintlify.com/paper-design/shaders/shaders/overview), [dithering](https://shaders.paper.design/dithering)). Its docs page is props tables + code; no randomize/export UI ([page](https://shaders.paper.design/dithering)).
- Unicorn Studio: layer-based WebGL editor ([docs](https://unicorn.studio/docs/getting-started/)); free tier caveats are third-party-reported ([uithings](https://uithings.com/what-is-unicorn-studio) via search, page itself 429'd on fetch).
- Haikei: SVG/PNG generators, free, code export paid/coming ([pricing](https://www.haikei.app/pricing/)).
- Dither Boy 6.0 (desktop, one-time purchase): 63 algorithms, palettes, effects stack, animation timeline, PNG/SVG/JPEG/MP4 ([Digital Production](https://digitalproduction.com/2026/03/18/dither-boy-6-0-brings-animation-and-video-polish/), [Studio AAA](https://studioaaa.com/product/dither-boy/)).
- Ditherit (free, in-browser, GIF support, local processing) ([listing](https://aiuxplayground.com/playground/ditherit-com)); MagicPattern dither generator, PNG/JPG, posters/album art/brand ([page](https://magicpattern.design/tools/dither-generator)).
- gggrain (SVG grain gradients, 3 colours, blend modes, SVG export) ([fffuel](https://fffuel.co/gggrain/)); ShaderGradient (React/Figma/Framer, URL-param presets) ([GitHub](https://github.com/zavalit/ruucm-shadergradient)); InstantGradient (PNG/WebP to 4K, MP4, CSS, Tailwind; dithering effect) ([review](https://instantgradient.com/blog/mesh_gradient_generator_review)).
- Not verified: feralui.dev/gradients (only a Peerlist listing, "painterly gradients, traditional Japanese colors") ([Peerlist](https://peerlist.io/physiohub/project/gradient-builder)); dithermark (no results); Spline, Canva plugins (not researched).

## Who
- Web designers/devs on Framer/Webflow/React: marketplace dither components, shader libs ([Framer](https://www.framer.com/marketplace/components/animated-dither/), [21st.dev](https://21st.dev/@paper-design/components/dithering.md)).
- Designers in Figma wanting noise/grain/gradient fills ([Product Hunt](https://www.producthunt.com/posts/noise-texture-for-figma)).
- Artists, glitch artists, video editors, print/embroidery ([Studio AAA](https://studioaaa.com/product/dither-boy/)).
- Aesthetic is a retro-minimalism trend (dither + monospace) ([uxtools](https://uxtools.kit.com/posts/rise-of-a-visual-design-trend-retro-minimalism)); HN sees a dithering article roughly monthly ([HN](https://hn.jakechampion.name/item/45750954)). Musicians/founders as users: **[inference]**, MagicPattern cites album art ([page](https://magicpattern.design/tools/dither-generator)).

## Jobs table
| Job | Who | Output | Evidence | Priority |
|---|---|---|---|---|
| Web hero/section background | front-end devs, Framer/Webflow designers | React/embed code, or static PNG/WebP | [Framer](https://www.framer.com/marketplace/components/animated-dither/), [21st.dev](https://21st.dev/@paper-design/components/dithering.md), [Unicorn](https://unicorn.studio/docs/getting-started/) | High |
| Social / OG / banner image | founders, content creators | PNG/JPG at platform size, text on top | [Haikei](https://haikei.app/blog/welcome-to-haikei/) (Twitter/Instagram sizes are "coming soon", i.e. demand but unmet) | High |
| Poster / album / brand art | designers, musicians **[inference]** | high-res PNG/JPG, text | [MagicPattern](https://magicpattern.design/tools/dither-generator) | Medium-high |
| Slide / pitch deck backgrounds | founders | PNG 16:9 | [Haikei](https://haikei.app/blog/welcome-to-haikei/) | Medium |
| Wallpaper | consumers **[inference]** | PNG at device sizes | No tool page found listing wallpaper sizes (Haikei: none) | Medium-low |
| Motion loop for video | video editors, creators | MP4/GIF | [Dither Boy](https://digitalproduction.com/2026/03/18/dither-boy-6-0-brings-animation-and-video-polish/), [Unicorn](https://unicorn.studio/docs/getting-started/), [InstantGradient](https://instantgradient.com/blog/mesh_gradient_generator_review) | Medium |
| Texture over other work (grain/dither fills) | Figma designers | transparent PNG, SVG | [Product Hunt](https://www.producthunt.com/posts/noise-texture-for-figma) | Low for us |

"What done looks like" **[inference]** for all: the result looks distinctive at real size, on the target page/canvas, with legible text; one export, no cleanup.

## Action sequences (top jobs)
Sequences are synthesized from tool flows; the Haikei flow is sourced ([Haikei](https://haikei.app/blog/welcome-to-haikei/)), the rest **[inference]**.
1. **Web hero:** land -> pick a scene/preset -> shuffle palette until one fits the brand -> set aspect (wide) -> tweak light/speed -> preview on a mock page at real size -> copy React code -> paste.
2. **Social/OG:** land -> choose size preset (1200x630, 1080x1080) -> pick scene -> shuffle -> add title text, position -> check contrast -> export PNG.
3. **Poster/album:** land -> pick scene -> set square/portrait -> palette from limited set -> composition (move the light/orb) -> title + small credit lines -> export high-res PNG.
4. **Motion loop:** pick scene -> set speed/loop length -> preview -> export MP4/GIF.

## Action inventory
| Action | Frequency | Jobs |
|---|---|---|
| Pick scene/preset/template | every session | all |
| Randomize/shuffle (palette first, then composition) | very high | all |
| Change palette/colours | very high | all |
| Set size/aspect (presets) | high | social, poster, deck, wallpaper |
| Export (PNG; or copy code) | every session | all |
| Add/edit text | high for image jobs, none for hero code | social, poster, deck |
| Drag light/subject on canvas | medium **[inference]** | poster, hero |
| Preview at real size / on page | medium | hero, social |
| Speed/motion | low-medium | hero, loop |
| Dither type, pixel size, grain | low after first set **[inference]** | all |
| Save/share link | low-medium (ShaderGradient shares URL params: [GitHub](https://github.com/zavalit/ruucm-shadergradient)) | hero |

Ignored controls: no usage telemetry exists; evidence is indirect. Reviewers call out confusing or dated UIs and thin controls ([review](https://instantgradient.com/blog/mesh_gradient_generator_review)), and simple tools (4 colours + randomize) are positioned as the fast path. Solutions seen: presets/galleries, randomize within constraints, simple vs advanced tiers, locking ([Digital Production](https://digitalproduction.com/2026/03/18/dither-boy-6-0-brings-animation-and-video-polish/)). I found no direct "too many sliders" quotes.

## Text handling
- Generators (Haikei, gggrain, MagicPattern dither, Dither Boy) do not mention text ([Studio AAA](https://studioaaa.com/product/dither-boy/), [fffuel](https://fffuel.co/gggrain/), [MagicPattern](https://magicpattern.design/tools/dither-generator)); users likely place type in Figma/Canva afterwards **[inference]**.
- Unicorn Studio: text is a layer with Google/custom fonts, can be a mask or extruded ([docs](https://unicorn.studio/docs/getting-started/)). Figma grain-on-text is a manual workaround ([Skillbox, Russian](https://skillbox.ru/media/design/figma-gauss-text/)).
- No source found on automatic legibility/contrast handling or poster templates. Design implication **[inference]**: offer 3-4 type presets, auto text colour/scrim check against the dithered area, and keep text un-dithered by default with an optional dithered-type mode.

## Export needs
- PNG/SVG baseline (Haikei, gggrain); PNG/WebP to 4K, MP4, CSS, Tailwind (InstantGradient) ([review](https://instantgradient.com/blog/mesh_gradient_generator_review)); image/video 4K/embed/JSON (Unicorn) ([docs](https://unicorn.studio/docs/getting-started/)); PNG/SVG/JPEG/MP4 (Dither Boy).
- Pain points: SVG grain is CPU-heavy, so gggrain suggests rasterizing to JPEG/WebP/AVIF ([fffuel](https://fffuel.co/gggrain/)); code export is paywalled at Haikei and Unicorn; free video capped at 720p/30 ([uithings via search](https://uithings.com/what-is-unicorn-studio)); no tool lists wallpaper/OG size presets, an opening.
- Dithering needs integer pixel scaling, so exports at multiple sizes must keep pixel size consistent **[inference]**.

## Layout patterns
- Unicorn: layers on a spatial canvas, effects from a top-right toolbar ([docs](https://unicorn.studio/docs/getting-started/)). Dither Boy: effects stack, timeline when animating, playback modes ([Digital Production](https://digitalproduction.com/2026/03/18/dither-boy-6-0-brings-animation-and-video-polish/)).
- Web generators: canvas plus a sidebar of settings and a dice button (Haikei); gggrain stacks controls, gallery, then About below ([fffuel](https://fffuel.co/gggrain/)).
- Paper's shader docs are documentation, not an editor ([page](https://shaders.paper.design/dithering)).
- Mobile: no source describes mobile handling for any of these. Open.

## Open questions
- Real user voice (Reddit/HN/X/YouTube) was not found; interview or survey needed to confirm job ranking.
- Which sizes people actually export (OG, wallpaper) is unsourced.
- Is video/GIF loop a must-have for v1?
- Do users want dithered text or clean text over a dithered background?
- Mobile: authoring on phones vs view-only.
- Paper Shaders licence conflicting sources; check before reusing patterns.
