# Agent tooling: Interface Craft review

36 icons for working with an agent: being asked, stopping it, checking its work, seeing what it costs, writing to it, and running it safely. The questions come from the agent components we are building. The counts are of tool calls in our own coding sessions, names and numbers only.

Timing sources: [`src/drawn/checking.ts`](../../src/drawn/checking.ts) for the first ten, [`src/drawn/toolbox.ts`](../../src/drawn/toolbox.ts) for the next fourteen, and [`src/drawn/workbench.ts`](../../src/drawn/workbench.ts) for the last twelve. Times below are in milliseconds from the start.

## Which one needs me?

| Icon | What acts on what | What stays still | When | Not to be confused with |
| --- | --- | --- | --- | --- |
| Approve | A rubber stamp comes down on a sheet and leaves its check. 1,893 bare go-aheads | The sheet | Lands at 340, check in view by 740 | Check is a result, and nobody decides it |
| Stop | A lit square key is pressed into a round housing and its light goes out | The housing | Down at 250, dark until 660 | Pause can carry on |
| Warning | A pebble hits a road sign, which rattles on its post in smaller and smaller swings | The ground it stands on | Hit at 205, still by 990 | Hint is an idea |
| Permission | A key goes into a shield and turns on its own length, and light shows through the keyhole | The shield | In at 390, turned at 620, lit until 930 | Lock and Unlock are padlocks, and nobody is asking |

## Is it really done?

| Icon | What acts on what | What stays still | When | Not to be confused with |
| --- | --- | --- | --- | --- |
| Receipt | A till prints a slip in three pulls, and the total gets a check | The till | Printed at 800, check at 1010 | Plan is what will happen |
| Diff | The new line is laid over the old one, and the word that changed lights up | The old line | Lined up at 400, word at 620 | Edit File swaps two lines on one page |
| Build | A block works loose from a wall and one hammer blow seats it | The wall | Blow at 400 | Code Run runs what exists |
| Branch | A dot leaves the main line, runs up a second line and arrives at its end | Both lines | Leaves at 200, arrives at 640 | Git is the company's mark |
| Merge | Two dots come up two lines, meet, and arrive as one bigger dot. The blue line and the pink one run into violet | All three lines | Meet and arrive by 620 | Branch has one line leaving. Here two arrive |
| Ship | Two clamps let go and a rocket lifts off its flame | The pad | Clamps open at 270, highest at 720 | Send is a message |

## What is filling it, and what did it cost?

| Icon | What acts on what | What stays still | When | Not to be confused with |
| --- | --- | --- | --- | --- |
| Context | A glass tank drains and fills again layer by layer, and the last layer nudges the line marked on it | The glass | Three layers at 430, 600 and 760 | Flask is an experiment |
| Compact | A press on two columns turns a loose stack into one thin sheet. 1,326 times | The columns and the base | Pressed from 520 to 840 | Tighten shortens one line |
| Memory | A card comes up out of a drawer and drops back into its place | The drawer | Up at 230, home at 640 | Save is a disk, Folder holds files |
| Cost | A coin drops into a slot, the last wheel of the counter goes all the way round, and the next coin lands | The counter's box | Coin in at 330, wheel home at 1060 | Gauge is speed or load |

## What is it using?

| Icon | What acts on what | What stays still | When | Not to be confused with |
| --- | --- | --- | --- | --- |
| Tool | A wrench turns a nut half a flat, takes a new hold and turns it the other half | The nut's place | Pulls end at 330 and 1100 | Settings is a gear |
| Connector | A plug goes into its socket and a lamp comes on. For MCP servers | The socket | In at 340, lit until 880 | Server is the machine |
| Skill | A folded recipe card opens and its three steps come up in order | The cover, with its egg | Open at 560, steps at 670, 790 and 910 | Book is for reading, Plan is a checklist |
| Find in Files | A lens runs along the lines of a file until one lights up. `grep` ran 14,484 times | The files | Three lines, found at 740 | Search has no file, Web Search has a globe |
| Database | The middle one of three drums turns, hands out a row and takes it back | The top and bottom drums | Turned by 480, row out at 640 | Postgres is one product |
| Screenshot | A camera's shutter closes, the flash goes and a picture slides out. Browser tools ran over 7,800 times | The camera | Shut at 390, picture out at 1070 | Image is the picture itself |

## Who is doing what, and since when?

| Icon | What acts on what | What stays still | When | Not to be confused with |
| --- | --- | --- | --- | --- |
| Subagents | Two small robots hop out from behind a big one, first left, then right, and its eyes follow. 712 of 897 transcripts | The big robot | Out at 680 and 930 | Hand-off passes one job on, Agent is alone |
| Trace | A line passes along a time axis and draws each bar from its start to its end | The axis | Passes from 220 to 940 | Chart's bars are amounts |
| Watch | A telescope on a stand sweeps, stops, and something far away glints. 301 calls | The stand | Stops at 890, glint from 820 | Eye shows or hides |
| Schedule | An alarm clock's hand comes round to a mark and the bells ring | The mark | Reaches it at 620, rings until 1090 | History's hands go back |

## Writing to it

| Icon | What acts on what | What stays still | When | Not to be confused with |
| --- | --- | --- | --- | --- |
| Attach | A paper clip slides down onto the corner of a page | The page | On at 360 | Lock is a loop over a box, so the clip shows all its turns |
| Slash Command | The slash key is pressed, a menu springs up behind it, and the marker moves down a row | The key's base | Pressed at 240, open at 500, moved at 820 | Code has brackets, Terminal has a prompt |
| Microphone | Sound comes in from both sides and the bars in the window jump | The stand | Arrives at 310, quiet by 1120 | Volume sends sound out, Read Aloud has words beside it |
| Prompt | A line is typed behind a moving caret and the send button is pressed | The box | Typed by 660, pressed at 850 | Message is a bubble, Text is a letter |

## Judging its answers

| Icon | What acts on what | What stays still | When | Not to be confused with |
| --- | --- | --- | --- | --- |
| Thumbs Up | A glove dips and comes up, its thumb a little behind | The wrist | Up at 420 | Approve is a decision, this is an opinion |
| Thumbs Down | The same glove the other way up. It lifts and drops | The wrist | Down at 440 | Thumbs Up, by its shape first and its cuff's color second |
| Eval | An answer lands on one pan of a balance, a check sits on the other, and the beam swings until it is level | The post | Lands at 330, level at 1170 | Test Suite passes or fails, this weighs |
| Dataset | Circles, squares and triangles drop into a tray, one kind to a row | The tray | One every 80 from 280 | Presets is a grid of keys that are all alike |

## Running it safely

| Icon | What acts on what | What stays still | When | Not to be confused with |
| --- | --- | --- | --- | --- |
| Sandbox | A bucket goes down on the sand and lifts off a castle, all inside the boards | The box and the spade | Down at 450, off by 790, flag at 930 | Flask is an experiment |
| Key | A key swings on its ring, and three dots come up on its tag where the letters would be | The ring | Dots at 750, 860 and 970 | Permission has a shield, Lock has no key |
| Hook | A parcel comes off, swings past, and the hook catches it | The bar | Caught at 640 | Attach holds on for good |
| Queue | The first parcel goes into a machine, the others move up, and another joins the end | The belt and the machine | Moved up by 580, joined at 860 | Waiting is one thing and time |

## What changed from the list

- **Diff** was going to slide a red line out and a green one in. Edit File already does that, so Diff compares two versions instead.
- **Permission** had a bar that slid back. A key that turns and a lit keyhole say it with fewer parts.
- **Compact** first looked like a stack of bars. Two columns made it a press.
- **Tool** first turned the nut in one pull, and the handle swung off the edge of the icon. Two half pulls stay inside it.
- **Attach** first looked like a padlock, with one wide loop over a wide sheet. It's now a real paper clip on a tall page.
- **Dataset** first looked like a keypad, because every sample was a disc. Three shapes fixed it, and it reads in one ink too.
- **Eval** had its check caught in the strings of the balance. The strings are behind it now.

## Review

- Looked at in color at nine or more moments each, on light or dark, and at 96, 48, 32, 24 and 16 pixels in all three materials on light.
- Played in a browser with a real pointer: every part named in a storyboard moved, and nothing was left running.
- **An icon is cut off at its own edge.** The stamp, the hammer and the rocket all went past it at first, so each now has room above it.
- **In one ink** the key melted into the shield, the lens was a blot, and the coin was a ring. The key is one outline now, the glass is clear, and the coin keeps its middle.
- [Pictures at rest and in motion](../motion-evidence/agent-tooling/).
- The state of a row stays with the agent kit's Status shapes. These icons say what a thing is and never carry the state alone.
- Applies MOT-01, 03, 05, 08, 14 and 16. Trace and Dataset are the exceptions to MOT-01: both are empty for about a tenth of a second before they fill.
- The first 24 compiled in the 16:00 build on 27 December, and the last twelve in the 18:00 one.
- The gap finder found no cuts in any of the 36, or in the nine tools. It did find thin see-through lines the eye had missed: between Compact's sheets, between Trace's bars, round Microphone's head and under Ship's nozzle. All are closed or opened wide now, and Build's hammer handle clears the wall. At 20 moments of each motion, two are left on purpose: the press lifting off its sheet, and an answer about to land on Eval's pan.
- No independent review yet.

The nine tools drawn in the same round are in [companies.md](companies.md).
