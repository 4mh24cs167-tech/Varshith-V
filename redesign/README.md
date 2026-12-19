# Varshith V

This standalone Next.js portfolio includes the walk-in, tech stack, About, Vovalyx, walking project gallery, Hall of Fame, education, hobbies and contact links. The parent directory still contains the original portfolio.

## Local preview

From the repository root, run `cd redesign`, `npm ci` and `npm run dev` with Node.js 22 or later. Open [the local portfolio](http://127.0.0.1:3001/). Run `npm run build` for production. Set the hosting project’s root directory to `redesign` and choose Next.js to serve this version. The main route uses the walking gallery. The car concept remains a separate preview at `/drive`.

## Motion and controls

The intro starts mid-stride at frame 25 of Varshith’s supplied Flow walk. Light rises from the shoes to the face over the first 0.7 seconds. The name reveals from the center, followed by the side labels and navigation. Use Escape or Skip intro to finish early. Replay intro starts the walk again. Reduced motion shows the final frame.

Scroll or use Tech stack to move into the tool showcase. Native scrolling moves the page. Scroll-linked CSS adds a slow pullback and depth to the entrance in supporting browsers. [useCrossing.js](app/useCrossing.js) changes the active group and pauses ambient effects outside the section. The Creative, Development and Platforms buttons jump to their scroll positions. Edit the tool lists in [Universe.jsx](app/Universe.jsx).

The walking clip retains the original face, sunglasses, suit and stride from the supplied Flow video. Both playback formats and the start and end poses come from the same footage.

[Portrait.jsx](app/Portrait.jsx) displays [Varshith’s supplied photo](public/varshith.webp) in its original colors. An SVG clip follows the outline of his hair and shirt. [LightTrail.jsx](app/LightTrail.jsx) draws the moving red light behind the portrait and pauses when the section is out of view. Reduced motion skips the trail. The built-in imagegen tool previously produced the empty [eclipse backdrop](public/eclipse.webp) from the original scene.

With the server running, `node film/checkPortal.mjs` checks the transition in both directions, samples frame timing and captures desktop and mobile screenshots.

## Preview and checks

Local videos and screenshot exports are excluded from version control. The scripts in `film/` use Playwright and a local Chrome installation. You can run `node film/checkEnd.mjs` to check navigation, responsive layouts, grades and contact controls. From this folder with the dev server running, `npm run check:hero` exercises the links, layout and animation at several sizes. Set CHROME to the browser executable if it is outside the default Windows location. To capture the MP4 with `npm run preview:hero`, use FFmpeg on PATH or set FFMPEG to its executable.

## Artwork

The original photo supplied on December 16 was the likeness reference for the suited portrait. The built-in imagegen tool created [stride.webp](public/stride.webp) and [orbit.webp](public/orbit.webp). The hero now uses the supplied green-screen walking video. [prepareWalk.mjs](film/prepareWalk.mjs) isolates and lights the figure, then exports 119 frames at 24 fps, silent transparent VP9, a packed H.264 fallback and matching opening and closing WebP poses. To rebuild these assets, run `node film/prepareWalk.mjs "path/to/Man_walking_toward_camera_2a8bc764_1080p.mp4"` with Sharp and FFmpeg available. [Walk.jsx](app/Walk.jsx) uses native video playback when alpha is available and starts the CSS timeline when playback begins. The original cinematic reference clip is used only for timing.

### Figure prompt

> Use case: identity-preserve. Single isolated full-length photographic cutout of this exact young adult man in the attached reference for his developer portfolio, true transparent alpha. Tall portrait 1024x1536. Exact same deep brown skin, clean shaven youthful face, smile, jaw, nose, and hairstyle as the input. No facial hair. He wears stylish narrow black rectangular sunglasses with subtle studio reflections. He is now dressed like a movie star in a tailored all-black fitted two-piece suit, open black blazer with subtle satin lapels, open-neck black dress shirt, black belt, elegant straight black trousers, black lace-up leather dress shoes. One hand on viewer RIGHT is nonchalantly placed in his trouser pocket, the other arm on the viewer LEFT hangs free slightly bent by his side in a walking motion with a silver watch visible. He is walking straight toward camera with quiet charisma and a slight smile, mid-stride, one foot slightly ahead of the other, legs visibly separated so the silhouette of each leg is clear. Straight on view at waist height. Realistic handsome confident normal-height proportions. Luxury cinematic fashion editorial photograph, dramatic softbox overhead key lights, sophisticated bright sculptural highlights on the black suit fabric and crisp thin crimson-red rim light along both sides of the jacket and trousers. Crisp hair, vivid natural skin, warm light on his face, distinct edges and contrast against dark background. Entire body is visible from head to toe with 4% space around including both shoes, centered. No backgrounds, no floor shadows, no props, no text, no logos. Standalone cutout on truly transparent background for compositing.

### Background prompt

> A widescreen landscape 16:9 high-end surreal cinematic photograph, 2048x1152, full bleed. Use the man in the reference only as wardrobe and hair reference FROM BEHIND. One solitary full length black silhouette of the same man in a black blazer and trousers, standing feet apart with both hands in his pockets, his back to camera, looking away from us. His hair is softly rim lit. Center of his head exactly in center of frame x=50%, top of head 34% down, his shoes silhouetted near bottom edge at y=92%. The figure takes only about 13 percent of the width. He's on a wet black mirror-like floor reflecting dim streaks of brilliant red light towards the viewer, horizon near the bottom. Setting is an infinitely deep nearly pitch-black atmospheric space, a slight haze, backlit by a fiery glowing scarlet red and orange thin near-circular eclipse ring of light behind his head and shoulders, roughly one third of frame height, halo partially obscured by smoke and the body, deep red cinematic light glowing behind him. Very dark outside the warm central glow. Some small floating glossy dark obsidian beveled metal cubes suspended weightlessly in this vast space at varying distances on both sides, slim red illuminated edge reflections, bits of dust catching light, deep perspective. A few out of focus cubes partially cropped in extreme bottom corners. Leave generous unobstructed dark negative space for separate graphic design overlays across the left and right areas, and clean dark space above him. Almost monochrome black, deep burgundy red and fiery red, breathtaking contrast, atmospheric volumetric light, analog film grain, realistic high end movie key art, sophisticated, minimal. No typography, no symbols, no logos, no app icons, no text, no graphics, no UI, no panels or cards, no other people.

Barlow Condensed comes from Fontsource. Most tool marks come from Simple Icons 13.21.0, with additional inline artwork for Figma, Spline, VS Code, and Midjourney. The font and icon licenses are in [fonts](public/fonts/LICENSE) and [logos](public/logos/LICENSE.md).



## About

After Platforms, [About](app/About.jsx) introduces Varshith, his studies and CTO role. Open View awards to see the three first-place finishes and résumé highlights. The scene uses two WebP exports generated with the built-in image tool. These are illustrative views of a workspace. The night version uses [the portrait](public/varshith.webp) as a reference and the day version uses the night scene as the edit target.

[Night image](public/studio-dark.webp)

> Photoreal cinematic editorial photograph in a square composition, edge-to-edge, no borders. Rear view from slightly above and behind the RIGHT shoulder of the young South Indian software developer in the attached photo, matching his short textured black hair, slim build, black collared shirt. His back is toward us, no visible face. He sits working at a sleek dark desk, gaze straight ahead on the monitors, hands naturally on a mechanical keyboard, in a stylish apartment studio at night overlooking defocused city lights through tall loft windows. Strong silhouette with very precise, gorgeous scarlet red edge light from a narrow vertical practical light on the right side of his room. A wide main monitor displaying an elegant, luminous scarlet-red topographic wireframe mountain landscape flowing across a very dark screen, a portrait side monitor displaying subtle syntax-highlighted code. Include a simple black desk lamp, analogue black headphones lying on desk, a small potted plant. Intentional and understated. Dark rich charcoal blacks with deep red accent lighting and restrained warm white reflections, realistic fine details, shallow depth of field, made with a 35mm film camera. Compose for a beautiful web layout: screens in middle at 38% across, back of man's head is 66% across at 40% height, shoulders and back of chair in lower right, leave breathing room above head. Soft deep shadow along left edge. No titles, no captions, no logos, no overlay graphics, no legible text. No illustration or 3D render.

[Day image](public/studio-day.webp)

> Edit this image into a daylight counterpart of the same exact scene. Keep square, same perspective, composition and scale, same young man and pose, same haircut and black shirt, same black monitors with red topographical mountain and code. Change only the room lighting and materials: bright softly sunlit studio in the morning, pale ivory walls, pale wood desk, daylight pouring through windows, softly out of focus muted light beige cityscape in the distance. Subtle warm sunlight rimlights hair. Light cream tones, black and restrained scarlet accents. The red vertical light fixture remains, no heavy red spill. Left side of the scene especially should be airy, bright, warm white. Maintain photographic realism. No words, no watermarks.


## Light-mode Tech Stack

The built-in image tool generated [the sunrise background](public/sunrise.webp) with this prompt.

> Create a stunning cinematic widescreen 2.2:1 landscape background plate for a light-mode developer portfolio. An ethereal, minimal, pristine, high-key sunrise over a vast almost white reflective mirror lake with soft tiny ripples in the foreground, wispy white mist resting over layers of very distant sharp alpine mountains framing both sides of the lake, and an open central valley. Muted blue-grey shadow details on snow-white mountain ridges, softly illuminated pink and peach edges. A single very precisely circular bright coral vermilion RED sun, clean solid red disc centered at x 50% y 52%, diameter 33% of the IMAGE HEIGHT, behind slight streaks of thin white atmospheric cloud at its lower edge. Sun above a distant low horizon at y 75%, red sunrise reflection subtly extending down the lake. Upper 35% of the picture is near-white ivory sky, very light and luminous with delicate whisper thin high clouds. Calm surreal photographic realism with Japanese composition, soft silver atmospheric depth and crisp fine texture, mostly luminous pearl white and the one red accent. No trees, no boats, no ring, no flares, no architecture, no humans, no typography or letters, NO graphics, no watermarks. Absolutely full-bleed.

## Company and projects

[Company](app/Company.jsx) follows About. The wave renderer samples [the official Vovalyx wordmark](public/vovalyx.svg) from [the company homepage](https://www.vovalyx.in/). The founder reveal reuses the hero end pose. The company text draws on the supplied title, the original portfolio and the [company team page](https://www.vovalyx.in/company).

[Projects](app/Projects.jsx) contains 12 stops. Native scrolling moves the camera down the hall. Click the preview to enlarge it, use the project index to jump directly to a stop or use the arrows and swipe controls. Reduced motion uses the same controls without scroll pinning.

With the development server running, use `node film/checkStudio.mjs` for responsive checks and `node film/captureStudio.mjs` to export the silent walkthrough with FFmpeg.


The eleven WebP screenshots in public/exhibits are optimized copies from [Vishesh’s project gallery](https://visheshgdevanur.vercel.app/), mapped in [project-sources.json](film/project-sources.json). ReliefChain uses the original PNG in public/work. The grooming project follows the Fur & Fern screenshot and WebWizards URL. Edit links and descriptions in [gallery.js](app/gallery.js). ENILS is omitted.

The moving figure uses a two-step cycle from the supplied Flow clip. To rebuild the gallery sheet after preparing the hero video, run this in the redesign folder.

```sh
ffmpeg -c:v libvpx-vp9 -i public/walk.webm -vf "trim=start_frame=32:end_frame=68,scale=256:640:flags=lanczos,format=bgra,tile=6x6:color=black@0" -frames:v 1 -c:v libwebp -q:v 86 public/work/stride.webp
```

Use `node film/checkMuseum.mjs` for gallery tests and `node film/captureMuseum.mjs` for the silent 18-second gallery preview.
