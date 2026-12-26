// The window onto the page (MAC_Portfolio utils/pageWindow.js): a hole in a black cover, sized by
// --w and --h in % of the screen, blurred by --blur, veiled by --tint while the route swaps.
// Leaving a page contracts to the peek; the next page's preloader takes over from that exact frame.
export const WINDOW = { width: 14, widthPhone: 40, height: 46, peekHeight: 42, blur: 24, blurLoaded: 8, peekTint: 0.85 };

const width = () => (window.matchMedia("(max-width: 900px)").matches ? WINDOW.widthPhone : WINDOW.width);

/** A slit of no height in the middle of the screen (first load). */
export const windowShut = () => ({ "--w": `${width()}%`, "--h": "0%", "--blur": `${WINDOW.blur}px`, "--tint": 0 });

/** The centred frosted window where one page hands over to the next. */
export const windowPeek = () => ({ "--w": `${width()}%`, "--h": `${WINDOW.peekHeight}%`, "--blur": `${WINDOW.blur}px`, "--tint": WINDOW.peekTint });

/** The whole screen, sharp. */
export const windowOpen = () => ({ "--w": "100%", "--h": "100%", "--blur": "0px", "--tint": 0 });
