# Pixels

One ball of dots that turns into a shape for each thing an agent does. The parts are in `registry/default/dither-marks.tsx` (the ball, its light, its colors) and `dither-creatures.tsx` (the shapes). The page is `/pixels`.

## The rules

1. **A shape does what the status does.** A spider searches because it crawls. If the link needs explaining, it's the wrong shape.
2. **It is the same dots.** Nothing fades in. A shape is a place for each dot of the ball.
3. **It moves the way the real thing moves.** A jellyfish closes fast and opens slowly. A spider has four legs on the ground.
4. **Dots stay dots.** In a solid part they keep the spacing of the ball, or it turns into a patch at 60 px.
5. **Green is done, red is failed, and everything else is the theme.** Green isn't given to work that wasn't checked.
6. **It has to be told apart at 60 px,** next to a line of text, and at 16 px when it stands still.

## What there is

| Status | Shape |
| --- | --- |
| thinking | jellyfish |
| reading, waiting | eye |
| searching | spider |
| fetching | shoal |
| writing | pencil |
| running | prompt |
| testing | flask |
| comparing | butterfly |
| sending | dandelion |
| loading | cotton |
| answering, idle | the ball |
| done, failed | check, cross |

In a reply nobody has to set this. The tool calls say what is running, and the ball turns into it.

## What it is made of

| Material | How it behaves |
| --- | --- |
| `dots` | Round, and larger where it is dark. It springs over to the next shape and swings a little |
| `dust` | Fine, and denser where it is dark. It lets go, the air carries it, and it gathers slowly |
| `sand` | Heavy. It falls into a heap, and climbs into the next shape from there |
| `blocks` | Squares on a grid, which move in steps |

No grain is told where to be. Its shape pulls at it like a spring, the air holds it back, and it has a speed of its own, so it is late, swings past and comes to rest. When the shape changes it is on its own for a moment, and what the material does then is most of its character. With `touch`, a pointer or a finger pushes the grains away.

```tsx
<DitherThinking material="sand">Reading 3 files</DitherThinking>
<DitherMark material={{...materials.dust, weight: 4}} touch />
```

A material of your own is a set of numbers: how hard it is pulled, how much the air holds it, how long it is on its own, and its weight. They are explained in `dither-marks.tsx`. Dust is what you get when you don't choose. Beside a line of text everything gathers about twice as fast, because a step may be over in a second. At 16 px, in the tab and the menu bar, there is no room for a material, and it is always dots.

## The browser tab

```tsx
<DitherTab doing="Reading 3 files" title="Reading 3 files" />
```

It draws nothing on the page. It changes the icon of the tab, and the title if you give one, and puts both back when it goes. A tab nobody looks at gets about one picture a second, and later fewer, so a shape has to be told apart when it stands still. At this size there are fewer and thicker dots, a shape fills the square, details are left out, and the eye doesn't blink. Safari may keep showing the icon that the page came with.

## The Mac's menu bar

`public/pixels-bar.js` is one script that a Mac can run as it is. The Pixels studio saves the pictures for it.

```sh
osascript -l JavaScript pixels-bar.js pixels.json &
echo "reading prompt-box.tsx" > ~/.dither-pixels/status
```

The first word is the status. Other words are understood too: "npm test is running" is `testing`. While it works it has the color of the other icons. It is in color when it waits for you, is done or has failed. All of the words show in its menu, and Quit is there. The script reads that one file, writes nothing but its folder, and sends nothing.

For an app of your own, such as one made with Electron, `pixelFrames()` in `dither-tiny.tsx` gives the same pictures.

## Ideas for more shapes

None of these is made yet.

- **Making a long chat shorter:** a pill bug that rolls up. It ends as the ball, which is the point.
- **Finding a bug:** a ladybird that walks, and is turned over.
- **Undoing:** a snail that goes back along its own trail.
- **Deleting:** a soap bubble that bursts.
- **Joining two branches:** two drops that become one.
- **Deploying:** a paper lantern that is let go.
- **Remembering:** a tree that grows a ring.
- **Asleep, or nothing to do:** a cat curled up, breathing.
- **Listening and speaking:** a drum skin that takes the shape of the voice.
- **Something is wrong but it goes on:** a puffer fish.

## Where it can go

1. **In every app that has an agent.** This is what the components do now.
2. **Where the agent isn't on the screen.** The tab and the menu bar are made. The lock screen of a phone isn't.
3. **As a file for people who don't write React:** a video now. A Lottie file or an animated svg would reach Figma and phones.
4. **As a shelf that others add to.** A link already carries a whole set, so a gallery would need a place to keep links.
