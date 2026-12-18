// Width in points of a single line of text, for sizing and centering a new text box.
// Usage: osascript -l JavaScript measure-text.js "<text>" "<PostScript font name>" <size>
// Fails loudly (non-zero exit) on an unknown font instead of returning a guess.
ObjC.import('AppKit');
function run(argv) {
  if (argv.length < 3) throw new Error('usage: measure-text.js "<text>" "<font>" <size>');
  const font = $.NSFont.fontWithNameSize(argv[1], Number(argv[2]));
  if (font.isNil()) throw new Error('unknown font: ' + argv[1]);
  const attrs = $.NSMutableDictionary.alloc.init;
  attrs.setObjectForKey(font, $.NSFontAttributeName);
  return Math.ceil($(argv[0]).sizeWithAttributes(attrs).width);
}
