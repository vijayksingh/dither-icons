// PIXELS BAR: shows in the Mac's menu bar what an agent does.
//
//   osascript -l JavaScript pixels-bar.js pixels.json
//
// `pixels.json` comes from the Pixels studio (dithered.dev/pixels). To say what is
// going on, write a word into a file, from anything that can:
//
//   echo reading > ~/.dither-pixels/status
//   echo "waiting Allow npm publish?" > ~/.dither-pixels/status
//
// The first word is the status, and all of it shows in the menu. It reads that
// file and its pictures, and nothing else. It sends nothing anywhere.
// To stop it, choose Quit in its menu.

ObjC.import('Cocoa');

function run(argv) {
  const files = $.NSFileManager.defaultManager, home = ObjC.unwrap($.NSHomeDirectory()), folder = `${home}/.dither-pixels`, said = `${folder}/status`;
  const read = path => { const text = $.NSString.stringWithContentsOfFileEncodingError($(path).stringByStandardizingPath, $.NSUTF8StringEncoding, null); return text.isNil() ? null : ObjC.unwrap(text); };
  const source = argv[0] && read(argv[0]);
  if (!source) return 'Give it the file from the Pixels studio: osascript -l JavaScript pixels-bar.js pixels.json';
  const {size, rate, into, words, status: looks} = JSON.parse(source), patterns = words.map(([name, pattern]) => [name, new RegExp(pattern, 'i')]);
  files.createDirectoryAtPathWithIntermediateDirectoriesAttributesError(folder, true, $(), null);

  // The strips are cut into frames once, half as large as their pixels, for a Retina screen.
  const frames = {};
  for (const name of Object.keys(looks)) {
    const {frames: count, plain, strip} = looks[name], sheet = $.NSBitmapImageRep.imageRepWithData($.NSData.alloc.initWithBase64EncodedStringOptions(strip, 0)), all = [];
    for (let i = 0; i < count; i++) {
      const cut = $.CGImageCreateWithImageInRect(sheet.CGImage, $.CGRectMake(i * size, 0, size, size)), image = $.NSImage.alloc.initWithCGImageSize(cut, $.NSMakeSize(size / 2, size / 2));
      // A template takes the color of the menu bar, light or dark.
      image.template = plain; all.push(image);
    }
    frames[name] = all;
  }
  const statusOf = text => {
    const first = text.trim().split(/\s/)[0].toLowerCase(); if (!first) return 'idle'; if (frames[first]) return first;
    const found = patterns.find(([, word]) => word.test(first)) || patterns.find(([, word]) => word.test(text));
    return found && frames[found[0]] ? found[0] : 'thinking';
  };

  const app = $.NSApplication.sharedApplication; app.setActivationPolicy($.NSApplicationActivationPolicyAccessory);
  const item = $.NSStatusBar.systemStatusBar.statusItemWithLength($.NSSquareStatusItemLength), menu = $.NSMenu.alloc.init, line = $.NSMenuItem.alloc.initWithTitleActionKeyEquivalent('Nothing to do', null, '');
  line.enabled = false; menu.addItem(line); menu.addItem($.NSMenuItem.separatorItem); menu.addItem($.NSMenuItem.alloc.initWithTitleActionKeyEquivalent('Quit', 'terminate:', 'q')); item.menu = menu;

  let shown = 'idle', wanted = 'idle', frame = into, back = false, ticks = 0, text = null; const calm = $.NSWorkspace.sharedWorkspace.accessibilityDisplayShouldReduceMotion;
  const look = () => {
    const next = read(said) || ''; if (next === text) return; text = next; wanted = statusOf(next);
    const words = next.trim().slice(0, 80); line.title = words || 'Nothing to do'; item.button.toolTip = words || 'Nothing to do'; item.button.setAccessibilityLabel(words || 'Nothing to do');
  };
  const draw = () => { item.button.image = frames[shown][Math.min(frame, frames[shown].length - 1)]; };
  ObjC.registerSubclass({name: 'PixelsClock', methods: {'tick:': {types: ['void', ['id']], implementation() {
    if (ticks++ % 3 === 0) look();
    if (calm) { if (shown !== wanted) { shown = wanted; frame = into; draw(); } return; }
    // It goes back to the ball the way it came, and turns into the next one from there.
    if (shown !== wanted && !back) { back = true; frame = into - 1; }
    else if (back) { if (--frame < 0) { back = false; shown = wanted; frame = 0; } }
    else { const all = frames[shown].length; if (all <= into + 1) { if (frame >= into) return; frame++; } else if (++frame >= all) frame = into; }
    draw();
  }}}});
  look(); shown = wanted; draw();
  $.NSTimer.scheduledTimerWithTimeIntervalTargetSelectorUserInfoRepeats(1 / rate, $.PixelsClock.alloc.init, 'tick:', $(), true);
  app.run;
}
