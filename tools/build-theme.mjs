import { mix, alpha, lighten, darken, contrast, relLum, deltaE, over as composite, hex2lch, lch2hex, parse } from './color.mjs';

const alphaOf = alpha;
const mixOf = mix;

function tokens(s) {
  const hc = s.hc || null;
  const dark = s.variant === 'dark' || s.variant === 'hcDark';
  const up = (c, t) => (dark ? lighten(c, t) : darken(c, t));
  const dn = (c, t) => (dark ? darken(c, t) : lighten(c, t));
  // a colour already near the end of its range barely moves on hover, so it moves the other way instead
  const hoverOf = (c, t) => (deltaE(up(c, t), c) >= 2 ? up(c, t) : dn(c, t));

  const bg = s.bg;
  const elev = s.bgElev || up(bg, 0.05);
  const chrome = s.bgChrome || dn(bg, 0.3);
  const over = up(bg, 0.1);
  const fg = s.fg;
  // connected tabs show the active tab as the editor cut out of the strip, so the strip lies on the text side
  // of the editor and at least as far from it as in Dark 2026 and Light 2026
  const towardText = (c) => (dark ? relLum(c) > relLum(bg) : relLum(c) < relLum(bg));
  const strip = hc ? chrome : reach(towardText(chrome) ? chrome : elev, bg, fg, 4.3);
  const depth = s.depth || depthRamp([s.syntax.keyword, s.syntax.string, s.syntax.number, s.syntax.type, s.syntax.func, s.syntax.tag], bg, dark, s.ansi);
  const hard = [bg, elev, chrome].reduce((a, b) => (dark ? (relLum(b) > relLum(a) ? b : a) : (relLum(b) < relLum(a) ? b : a)));
  const legible = (c, ground, target = 4.5) => {
    if (contrast(c, ground) >= target) return c;
    let best = c;
    for (let i = 1; i <= 19; i++) {
      best = dark ? lighten(c, i / 20) : darken(c, i / 20);
      if (contrast(best, ground) >= target) return best;
    }
    return best;
  };
  const dimBase = legible(s.fgDim || mix(fg, bg, 0.32), hard, 5.2);
  const field = dark ? mix(bg, fg, 0.08) : '#ffffff';
  // high contrast keeps its quieter text at 4.5 on every surface it is written on, the command center wash included
  const faint = hc ? [hard, field, composite(alpha(fg, 0.05), chrome)].reduce((c, g) => legible(c, g, 4.5), s.fgFaint || mix(fg, bg, 0.58)) : legible(s.fgFaint || mix(fg, bg, 0.58), hard, 3.4);
  const ghost = legible(mix(fg, bg, 0.68), hard, 2.6);
  const line = mix(bg, fg, 0.13);
  const line2 = mix(bg, fg, 0.24);
  const acc = s.accent || s.syntax.keyword;
  // VS Code keeps the syntax colours on the selection outside high contrast, so the selection eases until they read 3.0 on it
  const onSel = (k) => Math.min(...[s.syntax.keyword, s.syntax.func, s.syntax.string, s.syntax.type, s.syntax.number, s.syntax.tag, s.syntax.comment].map((c) => contrast(c, composite(alpha(acc, k / 100), bg))));
  let selK = dark ? 30 : 24;
  while (selK > 0 && onSel(selK) < 3.0) selK--;
  const sel = alpha(acc, selK / 100);
  const selSoft = alpha(acc, dark ? 0.16 : 0.13);
  const dim = [hard, strip].reduce((d, g) => legible(d, composite(selSoft, g), 4.0), dimBase);
  // the current match lies on the line's range highlight, over the selection when the editor keeps the focus (F3, Cmd+G)
  const onCurrent = (wash) => composite(wash, composite(alpha(acc, 0.1), composite(sel, bg)));
  let findAlpha = 0.38;
  while (findAlpha > 0.2 && (contrast(fg, composite(alpha(s.syntax.number, findAlpha), bg)) < 4.5
    || contrast(dark ? '#ffffff' : '#000000', onCurrent(alpha(s.syntax.number, findAlpha))) < 4.5)) findAlpha = Math.round(findAlpha * 100 - 2) / 100;
  const findWash = alpha(s.syntax.number, findAlpha);
  // Insiders draws the quick input, menus, hovers, dialogs and notifications (all on elev) as frosted glass, from 50% to 100% of
  // the surface over whatever lies under it, so text on them also reads with half of the editor, the strip or the chrome, and
  // with the text of the editor and the side bar, which its 12px blur keeps at about 12%
  const glass = [bg, chrome, strip, mix(bg, fg, 0.12), mix(elev, fg, 0.12)].map((u) => mix(u, elev, 0.5));
  // a dialog's glass lies on the window VS Code dims with #00000080
  const dialogGlass = [bg, chrome, strip, elev, mix(bg, fg, 0.12), mix(elev, fg, 0.12)].map((u) => mix(mix(u, '#000000', 0.5), elev, 0.5));
  const highlight = [over, elev, bg].reduce((c, g) => legible(c, g, 4.5), s.syntax.string);
  // links also sit on the status bar of a hover, which is the overlay surface; a hovered link also names a hovered card of the
  // customization discovery, the list hover over 4% of the text on the widget
  // a link written as code lies on the code wash (the number colour at 10%) in chat answers and dropdown descriptions, and a hovered
  // code block pill puts it on the list hover (6% of the text)
  const onCode = [bg, elev].map((g) => composite(alpha(s.syntax.number, 0.10), g));
  const linkOf = (c) => faded([over, ...glass, ...onCode, mix(bg, fg, 0.06), mix(elev, fg, 0.06)].reduce((x, g) => readsOn(x, g, 4.5), legible(legible(c, bg, 4.5), elev, 4.5)), bg, 0.9, 4.5);
  const activeLinkOf = (c) => faded([composite(alpha(fg, 0.06), mix(elev, fg, 0.04)), onCode[1]].reduce((x, g) => readsOn(x, g, 4.5), legible(legible(c, bg, 4.5), elev, 4.5)), bg, 0.9, 4.5);
  // a link is told from the text beside it by its colour alone, so where the function colour sits on the text it takes the family accent
  const apartFromText = (c) => deltaE(c, fg) >= 12;
  const linkSource = [s.syntax.func, acc, s.syntax.keyword, s.syntax.string, s.syntax.type, s.syntax.number, s.syntax.tag].find((c) => apartFromText(linkOf(c))) || acc;
  const link = linkOf(linkSource);
  const activeLink = apartFromText(activeLinkOf(s.syntax.string)) ? activeLinkOf(s.syntax.string) : activeLinkOf(linkSource);
  const findGround = [bg, elev, chrome, strip].map((surface) => composite(findWash, surface))
    .reduce((a, b) => (contrast(fg, b) < contrast(fg, a) ? b : a));
  const stripHover = hc ? elev : reach(strip, strip, fg, 3.0);
  // a decorated file name sits on the side bar, the strip, a hovered tab, modern or classic, the hovered and inactive selected rows (the text at 6%)
  // and the focused row a keyboard moves to, which keeps the name's own colour until it is selected
  const rowGrounds = [mix(elev, fg, 0.06), over];
  const nameGrounds = [elev, strip, mix(strip, fg, 0.06), stripHover, ...rowGrounds];
  // VS Code draws the letter of a decoration (M, U, a problem count) beside the name at 75%, and it keeps the 3.0 of a mark
  const letterOn = (c, grounds) => grounds.reduce((x, g) => away(x, g, (y) => contrast(mix(g, y, 0.75), g) >= 3.0, 95), c);
  // VS Code draws whitespace only on a selection by default, and the dots keep the 6 dE its own themes keep there, focused or not
  let wsShare = 0.2;
  while (wsShare < 0.5 && [sel, selSoft].some((s) => deltaE(mix(bg, fg, wsShare), composite(s, bg)) < 6.0)) wsShare = Math.round(wsShare * 100 + 1) / 100;
  const whitespace = mix(bg, fg, wsShare);
  // the search view shows each match in the side bar's text on the find highlight, so the highlight eases off until that text reads
  const sideText = legible(mix(fg, elev, 0.18), elev, 4.5);
  let matchAlpha = 0.24;
  const matchText = (a) => Math.min(contrast(sideText, composite(alpha(s.syntax.string, a), elev)), contrast(fg, composite(alpha(s.syntax.string, a), bg)));
  while (matchAlpha > 0.1 && matchText(matchAlpha) < 4.5) matchAlpha = Math.round((matchAlpha - 0.01) * 100) / 100;
  // a match also lies on the selection: the current one on the line's range highlight, the others inside a wider selection
  const findTextOff = [findGround, composite(findWash, composite(alpha(acc, 0.1), composite(selSoft, bg))), ...[sel, selSoft].map((k) => composite(alpha(s.syntax.string, matchAlpha), composite(k, bg)))]
    .reduce((c, g) => legible(c, g, 4.6), fg);
  let findText = findTextOff;
  for (let i = 1; i <= 100 && contrast(findText, onCurrent(findWash)) < 4.5; i++) findText = dark ? lighten(findTextOff, i / 100) : darken(findTextOff, i / 100);
  const lineHighlight = presence(bg, dark ? '#ffffff' : '#000000', dark ? 0.035 : 0.02, 3.0);
  const commentRange = composite(alpha(fg, 0.06), bg);
  const sliders = {
    rest: alpha(sliderTone(bg, fg, 2.0), 0.4),
    hover: alpha(sliderTone(bg, fg, 2.7), 0.6),
    active: alpha(sliderTone(bg, fg, 3.5), 0.75),
  };
  let ringBase = acc;
  for (const surface of [bg, elev, chrome, strip]) if (contrast(ringBase, surface) < 3) ringBase = legible(ringBase, surface, 3.0);
  // VS Code also draws the ring's colour as an icon on a toolbar or row hover, beside the chat input and in the chat
  const hovers = [bg, elev, field].map((g) => composite(alpha(fg, 0.06), composite(g, elev)));
  let ringK = ringLevel(ringBase, [bg, elev, chrome, strip], 3.0);
  while (ringK < 1 && hovers.some((g) => contrast(composite(alpha(ringBase, ringK), g), g) < 3.0)) ringK = Math.round(ringK * 100 + 1) / 100;
  const focusRing = alpha(ringBase, ringK);
  const strongBase = legible(ringBase, over, 3.0);
  const focusStrong = alpha(strongBase, Math.max(0.7, ringK, ringLevel(strongBase, [over], 3.0)));
  const onColor = (c) => {
    const white = contrast('#ffffff', c);
    const ink = contrast('#101014', c);
    if (white >= 4.5) return '#ffffff';
    if (ink >= 4.5) return '#101014';
    return white > ink ? '#ffffff' : '#101014';
  };
  const onAcc = onColor(acc);
  const calm = (c, ceiling = 45) => { const [L, C, h] = hex2lch(c); return C <= ceiling ? c : lch2hex(L, ceiling, h); };
  // Cursor paints the button at 90% of its strength, so the text has to clear 4.5 on it over every chrome surface
  let fill = calm(acc);
  for (let k = 0; k < 20; k++) {
    const text = onColor(fill);
    const weakest = Math.min(...[bg, elev, chrome].map((g) => contrast(text, composite(alpha(fill, 0.9), g))));
    if (weakest >= 4.5) break;
    fill = text === '#ffffff' ? darken(fill, 0.03) : lighten(fill, 0.03);
  }
  const onFill = onColor(fill);
  const st = s.status;
  const shadowInk = dark ? '#000000' : '#1a1a2e';
  const sh = (k) => alpha(shadowInk, dark ? k : k * 0.45);
  const shadow = sh(0.28);
  // the diff gutter lays the added and removed colours over the editor, and the line numbers sit on them
  const gutterK = 0.14;
  const gutterGrounds = [st.added, st.deleted].map((c) => composite(alpha(c, gutterK), bg));

  const y = s.syntax;
  const trio = bracketTrio({ y: s.syntax, bg, legible, declared: s.depth });
  // a bracket pair guide takes the colour of the brackets it joins, which cycle through the trio
  const pairGuides = {};
  for (let i = 1; i <= 6; i++) {
    pairGuides[`editorBracketPairGuide.background${i}`] = alpha(trio[(i - 1) % 3], 0.28);
    pairGuides[`editorBracketPairGuide.activeBackground${i}`] = alpha(trio[(i - 1) % 3], 0.6);
  }
  const sides = mergeSides({ y: s.syntax, bg, dark, legible, faint });
  return { bg, elev, chrome, over, fg, dim, faint, ghost, hard, hc, legible, line, line2, acc, fill, sel, selSoft, onAcc, onFill, onColor, st, y, depth, trio, sides, ansi: s.ansi, shadow, sh, up, dn, hoverOf, dark, field, strip, stripHover, sideText, handStatus: !!s.handStatus, glass, linkSource, rowGrounds, nameGrounds, letterOn, gutterK, sliders, focusRing, focusStrong, highlight, editor: {
    foreground: fg,
    // also the cost badge of the checked model in the chat model picker, on 18% of the button over the menu
    descriptionForeground: readsOn(dim, mix(elev, fill, 0.18), 4.0),
    disabledForeground: faint,
    // also the heading of the integrated browser's certificate hover, on glass
    errorForeground: glass.reduce((x, g) => readsOn(x, g, 4.5), legible(legible(st.error, bg, 4.5), elev, 4.5)),
    focusBorder: focusRing,
    // also the + and - of a diff, at 70% on the gutter washes, and the label of a chat picker on the pane or the input, plain or open
    'icon.foreground': hc ? dim : [elev, field, bg].flatMap((g) => [g, mix(g, fg, 0.06)]).reduce((x, g) => readsOn(x, g, 4.5), gutterGrounds.reduce((x, g) => faded(x, g, 0.7, 3.0), dim)),
    'selection.background': sel,
    'widget.border': line2,
    'widget.shadow': sh(0.26),
    'sash.hoverBorder': acc,
    'toolbar.hoverBackground': alpha(fg, 0.06),
    'toolbar.activeBackground': alpha(fg, 0.10),

    'textLink.foreground': link,
    'textLink.activeForeground': activeLink,
    'textPreformat.foreground': legible(y.number, mix(hard, y.number, 0.12), 5.4),
    'textPreformat.background': alpha(y.number, 0.10),
    'textBlockQuote.background': elev,
    'textBlockQuote.border': acc,
    'textCodeBlock.background': elev,
    'textSeparator.foreground': line2,

    'editor.background': bg,
    'editor.foreground': fg,
    // line numbers also sit in the peek view, half way to the raised surface, and in a notebook cell
    'editorLineNumber.foreground': [mix(bg, elev, 0.5), ...gutterGrounds, cellFill(bg, fg, 2.2)].reduce((c, g) => readsOn(c, g, hc ? 4.5 : 3.0), legible(ghost, bg, hc ? 4.5 : 3.0)),
    'editorLineNumber.activeForeground': [mix(bg, elev, 0.5), ...gutterGrounds].reduce((c, g) => readsOn(c, g, 4.5), acc),
    'editorLineNumber.dimmedForeground': mix(faint, bg, 0.55),
    'editorCursor.foreground': acc,
    'editorCursor.background': bg,
    'editorMultiCursor.primary.foreground': acc,
    'editorMultiCursor.secondary.foreground': legible(mix(acc, bg, 0.35), bg, 4.6),
    'editor.selectionBackground': sel,
    'editor.selectionForeground': fg,
    'editor.inactiveSelectionBackground': selSoft,
    'editor.selectionHighlightBackground': selSoft,
    'editor.selectionHighlightBorder': '#00000000',
    // VS Code keeps the syntax colours on these words, also inside a selection, so they are drawn as outlines
    'editor.wordHighlightBackground': hc ? alpha(y.func, 0.18) : '#00000000',
    'editor.wordHighlightStrongBackground': hc ? alpha(y.type, 0.2) : '#00000000',
    'editor.wordHighlightTextBackground': hc ? alpha(y.func, 0.18) : '#00000000',
    'editor.findMatchBackground': findWash,
    'editor.findMatchBorder': y.number,
    'editor.findMatchHighlightBackground': alpha(y.string, matchAlpha),
    // VS Code paints findMatchHighlightForeground on the current match and findMatchForeground on the others, so both read on the current one
    'editor.findMatchForeground': findText,
    'editor.findMatchHighlightForeground': findText,
    'editor.findRangeHighlightBackground': alpha(acc, 0.1),
    // drawn in the selection's own colour, as VS Code's themes draw it, at the strength that lays 14% of the accent on the editor;
    // on a selection it then adds nothing, and on any other wash it moves the text no further than the selection does
    'editor.hoverHighlightBackground': hc ? alpha(acc, 0.14) : alpha(composite(sel, bg), Math.min(1, 0.14 / Math.max(parse(sel).a, 0.14))),
    'editor.lineHighlightBackground': lineHighlight,
    'editor.lineHighlightBorder': '#00000000',
    'editor.rangeHighlightBackground': alpha(acc, 0.1),
    'editor.symbolHighlightBackground': alpha(y.type, 0.2),
    'editor.foldBackground': alpha(acc, 0.08),
    'editor.foldPlaceholderForeground': faint,
    'editorLink.activeForeground': y.string,
    'editorWhitespace.foreground': whitespace,
    'editorWordWrapIndicator.foreground': whitespace,
    'editorIndentGuide.background1': line,
    'editorIndentGuide.activeBackground1': mix(bg, fg, 0.34),
    'editorRuler.foreground': line,
    'editorCodeLens.foreground': mix(y.comment, fg, 0.15),
    'editorLightBulb.foreground': st.warn,
    'editorLightBulbAutoFix.foreground': st.ok,
    'editorLightBulbAi.foreground': y.tag,
    'editorBracketMatch.background': alpha(acc, 0.2),
    'editorBracketMatch.border': y.string,
    'editorBracketHighlight.foreground1': trio[0],
    'editorBracketHighlight.foreground2': trio[1],
    'editorBracketHighlight.foreground3': trio[2],
    'editorBracketHighlight.foreground4': trio[0],
    'editorBracketHighlight.foreground5': trio[1],
    'editorBracketHighlight.foreground6': trio[2],
    'editorBracketHighlight.unexpectedBracket.foreground': st.error,
    ...pairGuides,

    'editorError.foreground': softStatus(st.error),
    'editorWarning.foreground': softStatus(st.warn),
    'editorInfo.foreground': st.info,
    'editorHint.foreground': st.ok,
    'editorError.background': alpha(st.error, 0.08),
    'editorWarning.background': alpha(st.warn, 0.08),
    'editorInfo.background': alpha(st.info, 0.08),
    'problemsErrorIcon.foreground': softStatus(st.error),
    // also text: the labels of the chat pickers, on the chat pane or its toolbar hover (6% of the text), and the agent
    // permissions on menus, which Insiders turns to glass
    'problemsWarningIcon.foreground': dialogGlass.reduce((x, g) => readsOn(x, g, 3.0), [elev, mix(elev, fg, 0.06), ...glass].reduce((x, g) => readsOn(x, g, 4.5), softStatus(st.warn))),
    'problemsInfoIcon.foreground': dialogGlass.reduce((x, g) => readsOn(x, g, 3.0), [elev, mix(elev, fg, 0.06), ...glass].reduce((x, g) => readsOn(x, g, 4.5), st.info)),

    'editorGutter.background': bg,
    'editorGutter.modifiedBackground': st.modified,
    'editorGutter.addedBackground': st.added,
    'editorGutter.deletedBackground': st.deleted,
    'editorGutter.commentRangeForeground': commentRange,
    'editorGutter.commentGlyphForeground': fg,
    'editorGutter.commentUnresolvedGlyphForeground': legible(st.warn, commentRange, 4.5),
    'editorGutter.foldingControlForeground': dim,
    'editorGutter.itemBackground': alpha(acc, 0.14),
    'editorGutter.itemGlyphForeground': fg,

    'editorOverviewRuler.border': line,
    'editorOverviewRuler.background': cellFill(bg, fg, 5),
    'editorOverviewRuler.findMatchForeground': alpha(y.number, 0.6),
    'editorOverviewRuler.rangeHighlightForeground': alpha(acc, 0.4),
    'editorOverviewRuler.selectionHighlightForeground': alpha(acc, 0.4),
    'editorOverviewRuler.wordHighlightForeground': alpha(y.func, 0.4),
    'editorOverviewRuler.wordHighlightStrongForeground': alpha(y.type, 0.4),
    'editorOverviewRuler.wordHighlightTextForeground': alpha(y.func, 0.3),
    'editorOverviewRuler.modifiedForeground': alpha(st.modified, 0.8),
    'editorOverviewRuler.addedForeground': alpha(st.added, 0.8),
    'editorOverviewRuler.deletedForeground': alpha(st.deleted, 0.8),
    'editorOverviewRuler.errorForeground': softStatus(st.error),
    'editorOverviewRuler.warningForeground': softStatus(st.warn),
    'editorOverviewRuler.infoForeground': st.info,
    'editorOverviewRuler.bracketMatchForeground': y.string,
    'editorOverviewRuler.inlineChatInserted': alpha(st.added, 0.5),
    'editorOverviewRuler.inlineChatRemoved': alpha(st.deleted, 0.5),

    'editorWidget.background': elev,
    'editorWidget.foreground': fg,
    'editorWidget.border': line2,
    'editorWidget.resizeBorder': acc,
    'editorHoverWidget.background': elev,
    'editorHoverWidget.foreground': fg,
    'editorHoverWidget.border': line2,
    'editorHoverWidget.highlightForeground': readsOn(y.string, elev, 4.5),
    'editorHoverWidget.statusBarBackground': over,
    'editorSuggestWidget.background': elev,
    'editorSuggestWidget.border': line2,
    'editorSuggestWidget.foreground': fg,
    'editorSuggestWidget.highlightForeground': highlight,
    'editorSuggestWidget.focusHighlightForeground': highlight,
    'editorSuggestWidget.selectedBackground': over,
    'editorSuggestWidget.selectedForeground': fg,
    'editorSuggestWidget.selectedIconForeground': acc,
    'editorSuggestWidgetStatus.foreground': dim,
    'editorGhostText.foreground': legible(mix(y.comment, fg, 0.1), bg, 3.2),
    'editorGhostText.border': '#00000000',
    'editorGhostText.background': '#00000000',
    // sticky scroll shows code, so it keeps the editor ground and is set apart by its line and shadow
    'editorStickyScroll.background': bg,
    'editorStickyScroll.border': line,
    'editorStickyScroll.shadow': sh(0.10),
    'editorStickyScrollHover.background': hc ? apart(over, bg, dark ? '#ffffff' : '#000000', 3.0) : tintAway(bg, acc, 3.0, dark, Object.entries(y).filter(([k, c]) => typeof c === 'string' && k !== 'bg').map(([k, c]) => [c, k === 'comment' ? 4.0 : 4.5]).concat([[fg, 4.5]])),
    'editorInlayHint.background': alpha(acc, 0.08),
    'editorInlayHint.foreground': legible(mix(fg, bg, 0.18), mix(bg, acc, 0.1), 5.0),
    'editorInlayHint.typeBackground': alpha(y.type, 0.08),
    'editorInlayHint.typeForeground': legible(mix(y.type, fg, 0.3), mix(bg, y.type, 0.1), 4.5),
    'editorInlayHint.parameterBackground': alpha(y.param, 0.08),
    'editorInlayHint.parameterForeground': legible(mix(y.param, fg, 0.3), mix(bg, y.param, 0.1), 4.5),
    'editorUnnecessaryCode.opacity': alpha('#000000', 0.77),
    'editorUnnecessaryCode.border': '#00000000',

    'editorActionList.background': elev,
    'editorActionList.foreground': fg,
    'editorActionList.focusBackground': over,
    'editorActionList.focusForeground': fg,
  } };
}

function chrome(t) {
  const legible = t.legible;
  const { onColor, sh, bg, elev, chrome: ch, over, fg, dim, faint, line, line2, acc, fill, onFill, st, y, hoverOf, strip, stripHover, focusRing, focusStrong } = t;
  const filterWash = alphaOf(y.number, 0.3);
  const filterGround = [bg, ch, elev, strip].map((s) => composite(filterWash, s)).reduce((a, b) => (contrast(y.string, b) < contrast(y.string, a) ? b : a));
  const focusHighlight = legible(legible(y.string, filterGround, 4.5), t.over, 4.5);
  const listHover = alphaOf(fg, 0.06);
  const activeWash = alphaOf(fg, 0.10);
  const selectedWash = alphaOf(fg, 0.06);
  let outlineK = 22;
  while (outlineK < 100 && contrast(composite(alphaOf(fg, outlineK / 100), elev), elev) < 3.0) outlineK++;
  const inactiveOutline = alphaOf(fg, outlineK / 100);
  const warnName = t.handStatus ? st.warn : t.letterOn(t.nameGrounds.reduce((x, g) => readsOn(x, g, 4.5), st.warn), t.nameGrounds);
  const titleGrounds = [ch, ...[[fg, 0.1], [y.number, 0.07], [y.number, 0.12]].map(([c, k]) => composite(alphaOf(c, k), ch))];
  return {
    'titleBar.activeBackground': ch,
    'titleBar.activeForeground': legible(dim, ch, 4.5),
    'titleBar.inactiveBackground': ch,
    'titleBar.inactiveForeground': legible(faint, ch, 3.2),
    'titleBar.border': line,

    'commandCenter.background': alphaOf(fg, 0.05),
    // VS Code 1.140 writes the workspace name in the command center at 60%, a placeholder of its search, on the title bar or,
    // with the modern UI off, on the 5% wash of its input (10% hovered)
    'commandCenter.foreground': [ch, composite(alphaOf(fg, 0.05), ch)].reduce((x, g) => faded(x, g, 0.6, t.hc ? 4.5 : 3.2), legible(dim, t.hard, 5.0)),
    'commandCenter.border': line2,
    'commandCenter.activeBackground': alphaOf(fg, 0.1),
    'commandCenter.activeForeground': faded(fg, composite(alphaOf(fg, 0.1), ch), 0.6, t.hc ? 4.5 : 3.2),
    'commandCenter.activeBorder': acc,
    'commandCenter.inactiveBorder': line,
    'commandCenter.debuggingBackground': alphaOf(acc, 0.2),

    'activityBar.background': ch,
    'activityBar.foreground': fg,
    'activityBar.inactiveForeground': legible(faint, ch, 3.2),
    'activityBar.border': line,
    'activityBar.activeBorder': acc,
    'activityBar.activeFocusBorder': acc,
    'activityBar.dropBorder': acc,
    'activityBarBadge.background': fill,
    'activityBarBadge.foreground': onFill,
    'activityBarTop.background': ch,
    'activityBarTop.foreground': fg,
    'activityBarTop.inactiveForeground': faint,
    'activityBarTop.activeBorder': acc,
    'activityBarTop.activeBackground': over,
    'activityBarTop.dropBorder': acc,
    'modernActivityBar.background': ch,
    'modernActivityBar.inactiveBackground': ch,
    'modernActivityBar.border': line2,
    'modernActivityBarItem.activeBackground': activeWash,
    'modernActivityBarItem.activeForeground': fg,
    'modernActivityBarItem.hoverBackground': listHover,
    'modernActivityBarItem.hoverForeground': fg,
    'modernPanel.border': line2,
    'modernSash.gripForeground': t.hc ? fg : faint,
    'modernSideBar.background': elev,
    'modernSideBar.foreground': t.sideText,
    'modernSideBar.border': line2,
    'modernUI.shellBackground': ch,
    'modernUI.inactiveShellBackground': ch,

    'profileBadge.background': fill,
    'profileBadge.foreground': onFill,
    'profiles.sashBorder': line2,

    'sideBar.background': elev,
    'sideBar.foreground': t.sideText,
    'sideBar.border': line,
    'sideBar.dropBackground': alphaOf(acc, 0.14),
    'sideBarTitle.background': elev,
    'sideBarTitle.foreground': legible(dim, elev, 4.5),
    'sideBarTitle.border': line,
    'sideBarTitle.connectedTabsBorder': line2,
    'sideBarSectionHeader.background': elev,
    'sideBarSectionHeader.foreground': fg,
    'sideBarSectionHeader.border': line,
    'sideBarActivityBarTop.border': line,
    'sideBarStickyScroll.background': elev,
    'sideBarStickyScroll.border': line,
    'sideBarStickyScroll.shadow': sh(0.18),

    'list.activeSelectionBackground': over,
    'list.activeSelectionForeground': fg,
    'list.activeSelectionIconForeground': acc,
    'list.inactiveSelectionBackground': alphaOf(fg, 0.06),
    'list.inactiveSelectionForeground': fg,
    'list.inactiveSelectionIconForeground': dim,
    'list.hoverBackground': listHover,
    'list.hoverForeground': fg,
    'list.focusBackground': over,
    'list.focusForeground': fg,
    'list.focusOutline': focusRing,
    'list.focusAndSelectionOutline': focusStrong,
    'list.focusHighlightForeground': focusHighlight,
    'list.inactiveFocusBackground': alphaOf(fg, 0.04),
    'list.inactiveFocusOutline': inactiveOutline,
    'list.highlightForeground': t.highlight,
    'list.errorForeground': t.handStatus ? st.error : t.letterOn(t.nameGrounds.reduce((x, g) => readsOn(x, g, 4.5), st.error), t.nameGrounds),
    'list.warningForeground': warnName,
    'agentSessionNeedsInput.foreground': titleGrounds.reduce((x, g) => readsOn(x, g, 4.5), warnName),
    'list.deemphasizedForeground': faint,
    'list.invalidItemForeground': t.handStatus ? st.error : t.letterOn([elev, ...t.rowGrounds].reduce((x, g) => readsOn(x, g, 4.5), st.error), [elev, ...t.rowGrounds]),
    'list.dropBackground': alphaOf(acc, 0.16),
    'list.dropBetweenBackground': acc,
    'list.filterMatchBackground': filterWash,
    'list.filterMatchBorder': y.number,
    'listFilterWidget.background': over,
    'listFilterWidget.outline': acc,
    'listFilterWidget.noMatchesOutline': st.error,
    'listFilterWidget.shadow': sh(0.22),
    'tree.indentGuidesStroke': line2,
    'tree.inactiveIndentGuidesStroke': line,
    'tree.tableColumnsBorder': line,
    'tree.tableOddRowsBackground': alphaOf(fg, 0.03),

    'editorGroup.border': line,
    'editorGroup.dropBackground': alphaOf(acc, 0.14),
    'editorGroup.emptyBackground': bg,
    'editorGroup.focusedEmptyBorder': acc,
    'editorGroup.dropIntoPromptBackground': elev,
    'editorGroup.dropIntoPromptForeground': fg,
    'editorGroup.dropIntoPromptBorder': line2,
    'editorGroupHeader.tabsBackground': strip,
    'editorGroupHeader.connectedTabsBackground': strip,
    'editorGroupHeader.tabsBorder': line,
    'editorGroupHeader.noTabsBackground': bg,
    'editorGroupHeader.border': t.hc ? line : undefined,

    'tab.activeBackground': bg,
    'tab.activeForeground': fg,
    'tab.activeBorder': bg,
    'tab.activeBorderTop': acc,
    'tab.inactiveBackground': strip,
    'tab.inactiveForeground': legible(mix(dim, faint, 0.4), strip, 4.5),
    'tab.border': line,
    'tab.divider': line,
    'tab.hoverBackground': stripHover,
    'tab.hoverForeground': fg,
    'tab.hoverBorder': '#00000000',
    'tab.unfocusedActiveBackground': bg,
    'tab.unfocusedActiveForeground': dim,
    'tab.unfocusedActiveBorder': '#00000000',
    'tab.unfocusedActiveBorderTop': mixOf(acc, ch, 0.5),
    'tab.unfocusedInactiveBackground': strip,
    'tab.unfocusedInactiveForeground': legible(faint, strip, 3.4),
    'tab.unfocusedHoverBackground': stripHover,
    'tab.unfocusedHoverForeground': legible(dim, stripHover, 4.5),
    'tab.unfocusedHoverBorder': '#00000000',
    'tab.lastPinnedBorder': line2,
    'tab.dragAndDropBorder': acc,
    'tab.activeModifiedBorder': st.modified,
    'tab.inactiveModifiedBorder': mixOf(st.modified, strip, 0.5),
    'tab.unfocusedActiveModifiedBorder': mixOf(st.modified, ch, 0.4),
    'tab.unfocusedInactiveModifiedBorder': mixOf(st.modified, strip, 0.65),
    'tab.selectedBackground': selectedWash,
    'tab.selectedForeground': fg,
    'tab.selectedBorderTop': acc,
    'modernTab.activeBackground': activeWash,
    'modernTab.activeForeground': fg,
    'modernTab.hoverBackground': listHover,
    'modernTab.hoverForeground': fg,
    'modernEditorTab.activeBackground': activeWash,
    'modernEditorTab.activeForeground': fg,
    'modernEditorTab.inactiveBackground': '#00000000',
    'modernEditorTab.hoverBackground': listHover,
    'modernEditorTab.hoverForeground': fg,
    'modernEditorTab.activeHoverBackground': activeWash,
    'modernEditorTab.activeActionBackground': composite(activeWash, bg),
    'modernEditorTab.activeHoverActionBackground': composite(activeWash, bg),
    'modernEditorTab.hoverActionBackground': composite(listHover, bg),
    'modernEditorTab.selectedActionBackground': composite(selectedWash, bg),

    'breadcrumb.background': bg,
    'breadcrumb.foreground': dim,
    'breadcrumb.focusForeground': fg,
    'breadcrumb.activeSelectionForeground': y.string,
    'breadcrumbPicker.background': elev,

    'panel.background': elev,
    'panel.border': line,
    'panel.dropBorder': acc,
    'panelTitle.activeBorder': acc,
    'panelTitle.activeForeground': fg,
    'panelTitle.inactiveForeground': legible(faint, elev, 3.2),
    'panelTitle.border': line,
    'panelTitle.connectedTabsBorder': line2,
    'panelInput.border': line2,
    'panelSection.border': line,
    'panelSection.dropBackground': alphaOf(acc, 0.14),
    'panelSectionHeader.background': elev,
    'panelSectionHeader.foreground': fg,
    'panelSectionHeader.border': line,
    'panelStickyScroll.background': elev,
    'panelStickyScroll.border': line,
    'panelStickyScroll.shadow': sh(0.18),
    'outputView.background': elev,

    'statusBar.background': ch,
    'statusBar.inactiveBackground': ch,
    // also beside a hovered compact entry, which VS Code paints with the hover background, high contrast aside
    'statusBar.foreground': t.hc ? legible(dim, ch, 4.5) : readsOn(legible(dim, ch, 4.5), composite(alphaOf(fg, 0.1), ch), 4.5),
    'statusBar.border': line,
    'statusBar.debuggingBackground': st.warn,
    'statusBar.debuggingForeground': onColor(st.warn),
    'statusBar.debuggingBorder': '#00000000',
    'statusBar.noFolderBackground': ch,
    'statusBar.noFolderForeground': legible(faint, ch, 4.6),
    'statusBar.noFolderBorder': line,
    'statusBar.focusBorder': acc,
    'statusBarItem.hoverBackground': alphaOf(fg, 0.1),
    'statusBarItem.hoverForeground': fg,
    'statusBarItem.activeBackground': alphaOf(fg, 0.16),
    'statusBarItem.focusBorder': acc,
    'statusBarItem.prominentBackground': alphaOf(fg, 0.14),
    'statusBarItem.prominentForeground': fg,
    'statusBarItem.prominentHoverBackground': alphaOf(fg, 0.2),
    // its hover wash lies over the item's own
    'statusBarItem.prominentHoverForeground': readsOn(fg, composite(alphaOf(fg, 0.2), composite(alphaOf(fg, 0.14), ch)), 4.5),
    ...remoteIndicator(t),
    'statusBarItem.errorBackground': st.error,
    'statusBarItem.errorForeground': onColor(st.error),
    'statusBarItem.errorHoverBackground': hoverOf(st.error, 0.1),
    'statusBarItem.errorHoverForeground': onColor(hoverOf(st.error, 0.1)),
    'statusBarItem.warningBackground': st.warn,
    'statusBarItem.warningForeground': onColor(st.warn),
    'statusBarItem.warningHoverBackground': hoverOf(st.warn, 0.1),
    'statusBarItem.warningHoverForeground': onColor(hoverOf(st.warn, 0.1)),
    'statusBarItem.compactHoverBackground': alphaOf(fg, 0.14),
    'statusBarItem.offlineBackground': st.deleted,
    'statusBarItem.offlineForeground': onColor(st.deleted),
    'statusBarItem.offlineHoverBackground': hoverOf(st.deleted, 0.1),
    'statusBarItem.offlineHoverForeground': onColor(hoverOf(st.deleted, 0.1)),
  };
}

function controls(t) {
  const legible = t.legible;
  const { bg, elev, over, fg, dim, faint, line, line2, acc, fill, onFill, st, y, shadow, hoverOf, dark, field, sliders } = t;
  return {
    'input.background': field,
    'input.foreground': fg,
    'input.border': line2,
    'input.placeholderForeground': legible(faint, field, 3.2),
    'inputOption.activeBackground': alphaOf(acc, 0.22),
    'inputOption.activeBorder': acc,
    'inputOption.activeForeground': fg,
    'inputOption.hoverBackground': alphaOf(fg, 0.1),
    'inputValidation.errorBackground': mixOf(bg, st.error, dark ? 0.12 : 0.03),
    'inputValidation.errorForeground': fg,
    'inputValidation.errorBorder': st.error,
    'inputValidation.warningBackground': mixOf(bg, st.warn, dark ? 0.14 : 0.07),
    'inputValidation.warningForeground': fg,
    'inputValidation.warningBorder': st.warn,
    'inputValidation.infoBackground': mixOf(bg, st.info, dark ? 0.14 : 0.07),
    'inputValidation.infoForeground': fg,
    'inputValidation.infoBorder': st.info,

    'dropdown.background': field,
    'dropdown.listBackground': elev,
    'dropdown.foreground': fg,
    'dropdown.border': line2,

    'button.background': fill,
    'button.foreground': onFill,
    'button.border': alphaOf(fg, 0.12),
    'button.hoverBackground': hoverOf(fill, 0.12),
    'button.separator': alphaOf(onFill, 0.35),
    'button.secondaryBackground': over,
    'button.secondaryForeground': fg,
    'button.secondaryHoverBackground': mixOf(over, fg, 0.08),
    'extensionButton.background': fill,
    'extensionButton.foreground': onFill,
    'extensionButton.border': alphaOf(fg, 0.12),
    'extensionButton.hoverBackground': hoverOf(fill, 0.12),
    'extensionButton.prominentBackground': fill,
    'extensionButton.prominentForeground': onFill,
    'extensionButton.prominentHoverBackground': hoverOf(fill, 0.12),
    'extensionButton.separator': alphaOf(onFill, 0.35),
    'extensionBadge.remoteBackground': fill,
    'extensionBadge.remoteForeground': onFill,
    'extensionIcon.starForeground': st.warn,
    'extensionIcon.verifiedForeground': st.ok,
    'extensionIcon.preReleaseForeground': underWhite(y.tag),
    'extensionIcon.sponsorForeground': y.tag,

    'checkbox.background': field,
    'checkbox.foreground': legible(acc, field, 5.0),
    'checkbox.border': line2,
    'checkbox.selectBackground': elev,
    'checkbox.selectBorder': acc,
    'radio.activeBackground': alphaOf(acc, 0.22),
    'radio.activeForeground': fg,
    'radio.activeBorder': acc,
    'radio.inactiveBackground': alphaOf(fg, 0.04),
    'radio.inactiveForeground': dim,
    'radio.inactiveBorder': line2,
    'radio.inactiveHoverBackground': alphaOf(fg, 0.1),

    'badge.background': fill,
    'badge.foreground': onFill,
    'progressBar.background': acc,

    'scrollbar.shadow': shadow,
    'scrollbarSlider.background': sliders.rest,
    'scrollbarSlider.hoverBackground': sliders.hover,
    'scrollbarSlider.activeBackground': sliders.active,

    'minimap.background': bg,
    'minimap.foregroundOpacity': alphaOf('#000000', 0.8),
    'minimap.findMatchHighlight': y.number,
    'minimap.selectionHighlight': alphaOf(acc, 0.5),
    'minimap.selectionOccurrenceHighlight': alphaOf(acc, 0.3),
    'minimap.errorHighlight': softStatus(st.error),
    'minimap.warningHighlight': softStatus(st.warn),
    'minimap.infoHighlight': st.info,
    'minimap.chatEditHighlight': alphaOf(y.tag, 0.4),
    'minimapSlider.background': alphaOf(sliderTone(bg, fg, 1.8), 0.35),
    'minimapSlider.hoverBackground': alphaOf(sliderTone(bg, fg, 2.4), 0.5),
    'minimapSlider.activeBackground': alphaOf(sliderTone(bg, fg, 3.0), 0.65),
    'minimapGutter.addedBackground': st.added,
    'minimapGutter.modifiedBackground': st.modified,
    'minimapGutter.deletedBackground': st.deleted,

    'quickInput.background': elev,
    'quickInput.foreground': fg,
    'quickInputList.focusBackground': over,
    'quickInputList.focusForeground': fg,
    'quickInputList.focusIconForeground': acc,
    'quickInputTitle.background': over,
    'pickerGroup.border': line,
    // VS Code writes it as the right hand text of a dropdown option, such as the default of a Settings enum; the group labels of the
    // quick input take descriptionForeground, whose rule outweighs this one
    'pickerGroup.foreground': readsOn(acc, elev, 4.5),
    'keybindingLabel.background': dark ? mixOf(bg, fg, 0.16) : mixOf(bg, fg, 0.10),
    'keybindingLabel.foreground': legible(fg, dark ? mixOf(bg, fg, 0.16) : mixOf(bg, fg, 0.10), 7),
    'keybindingLabel.border': dark ? mixOf(bg, fg, 0.26) : mixOf(bg, fg, 0.20),
    'keybindingLabel.bottomBorder': dark ? mixOf(bg, fg, 0.30) : mixOf(bg, fg, 0.24),
    'keybindingTable.headerBackground': alphaOf(fg, 0.03),
    'keybindingTable.rowsBackground': alphaOf(fg, 0.03),

    'menu.background': elev,
    'menu.foreground': fg,
    'menu.border': line2,
    'menu.selectionBackground': over,
    'menu.selectionForeground': fg,
    'menu.selectionBorder': '#00000000',
    'menu.separatorBackground': line2,
    'menubar.selectionBackground': alphaOf(fg, 0.1),
    'menubar.selectionForeground': fg,
    'menubar.selectionBorder': '#00000000',

    'banner.background': over,
    'banner.foreground': fg,
    'banner.iconForeground': acc,
  };
}

function integrations(t) {
  const sides = t.sides;
  const legible = t.legible;
  const onColor = t.onColor;
  const A = t.ansi;
  const termBg = t.elev;
  const bright = (c) => {
    const nominal = t.dark ? 0.20 : 0.15;
    for (let i = Math.round(nominal * 100); i >= 2; i--) {
      const cand = lighten(c, i / 100);
      if (contrast(cand, termBg) >= 3.2) return cand;
    }
    return lighten(c, 0.02);
  };
  const { sh, bg, elev, over, fg, dim, faint, line, line2, acc, st, y, dark } = t;
  const diff = diffWashes(t);
  // the matched word of a reference in the peek keeps the text colour on its wash, the row plain, selected or hovered (6%)
  let refK = 0.3;
  while (refK > 0.1 && [elev, over, mix(elev, fg, 0.06)].some((g) => contrast(fg, composite(alphaOf(y.number, refK), g)) < 4.5)) refK = Math.round(refK * 100 - 1) / 100;
  const termWash = (c, start, floor, step) => {
    let a = start;
    while (a > floor && contrast(fg, composite(alpha(c, a / 100), termBg)) < 4.5) a -= step;
    return alpha(c, a / 100);
  };
  return {
    'terminal.background': elev,
    'terminal.foreground': fg,
    'terminal.selectionBackground': alpha(t.acc, t.dark ? 0.24 : 0.16),
    'terminal.inactiveSelectionBackground': t.selSoft,
    'terminal.selectionForeground': fg,
    'terminal.border': line,
    'terminal.dropBackground': alphaOf(acc, 0.14),
    'terminal.tab.activeBorder': acc,
    // xterm draws the active match without its alpha, so it gets the wash already laid on the terminal
    'terminal.findMatchBackground': composite(termWash(y.number, 38, 20, 2), termBg),
    'terminal.findMatchBorder': y.number,
    'terminal.findMatchHighlightBackground': termWash(y.string, 24, 10, 1),
    'terminal.hoverHighlightBackground': alphaOf(acc, 0.14),
    'terminalCursor.foreground': t.legible(acc, elev, 4.5),
    'terminalCursor.background': bg,
    'terminalCommandDecoration.defaultBackground': faint,
    'terminalCommandDecoration.successBackground': st.ok,
    'terminalCommandDecoration.errorBackground': st.error,
    'terminalOverviewRuler.cursorForeground': acc,
    'terminalOverviewRuler.findMatchForeground': y.number,
    'terminalStickyScroll.background': elev,
    'terminalStickyScrollHover.background': apart(over, elev, dark ? '#ffffff' : '#000000', 3.0),
    'terminal.ansiBlack': dark ? mixOf(bg, fg, 0.16) : mixOf(fg, bg, 0.06),
    'terminal.ansiRed': A.red,
    'terminal.ansiGreen': A.green,
    'terminal.ansiYellow': A.yellow,
    'terminal.ansiBlue': A.blue,
    'terminal.ansiMagenta': A.magenta,
    'terminal.ansiCyan': A.cyan,
    'terminal.ansiWhite': dark ? mixOf(fg, bg, 0.2) : mixOf(fg, bg, 0.55),
    'terminal.ansiBrightBlack': dark ? faint : mixOf(fg, bg, 0.38),
    'terminal.ansiBrightRed': bright(A.red),
    'terminal.ansiBrightGreen': bright(A.green),
    'terminal.ansiBrightYellow': bright(A.yellow),
    'terminal.ansiBrightBlue': bright(A.blue),
    'terminal.ansiBrightMagenta': bright(A.magenta),
    'terminal.ansiBrightCyan': bright(A.cyan),
    'terminal.ansiBrightWhite': dark ? fg : mixOf(fg, bg, 0.72),

    ...gitDecorations(t),
    ...scmGraphColors(t),
    'scmGraph.historyItemHoverAdditionsForeground': st.added,
    'scmGraph.historyItemHoverDeletionsForeground': st.deleted,

    ...diff,
    'diffEditor.border': line,
    'diffEditor.diagonalFill': line2,
    'diffEditor.unchangedRegionBackground': elev,
    'diffEditor.unchangedRegionForeground': dim,
    'diffEditor.unchangedRegionShadow': sh(0.14),
    'diffEditor.unchangedCodeBackground': alphaOf(fg, 0.03),
    'diffEditor.move.border': y.tag,
    'diffEditor.moveActive.border': y.number,
    'diffEditorOverview.insertedForeground': alphaOf(st.added, 0.6),
    'diffEditorOverview.removedForeground': alphaOf(st.deleted, 0.6),
    'diffEditorGutter.insertedLineBackground': alphaOf(st.added, t.gutterK),
    'diffEditorGutter.removedLineBackground': alphaOf(st.deleted, t.gutterK),
    'multiDiffEditor.headerBackground': elev,
    'multiDiffEditor.background': bg,
    'multiDiffEditor.border': line,

    'merge.currentHeaderBackground': alphaOf(sides.current, sides.headerK),
    'merge.currentContentBackground': alphaOf(sides.current, sides.contentK),
    'merge.incomingHeaderBackground': alphaOf(sides.incoming, sides.headerK),
    'merge.incomingContentBackground': alphaOf(sides.incoming, sides.contentK),
    'merge.commonHeaderBackground': alphaOf(faint, sides.commonHeaderK),
    'merge.commonContentBackground': alphaOf(faint, sides.commonContentK),
    'merge.border': '#00000000',
    // the merge editor shows its changes as the diff editor does, on the washes that keep the code readable
    'mergeEditor.change.background': diff['diffEditor.insertedLineBackground'],
    'mergeEditor.change.word.background': diff['diffEditor.insertedTextBackground'],
    'mergeEditor.changeBase.background': diff['diffEditor.removedLineBackground'],
    'mergeEditor.changeBase.word.background': diff['diffEditor.removedTextBackground'],
    'mergeEditor.conflict.unhandledUnfocused.border': alphaOf(st.warn, 0.5),
    'mergeEditor.conflict.unhandledFocused.border': st.warn,
    'mergeEditor.conflict.handledUnfocused.border': alphaOf(st.ok, 0.35),
    'mergeEditor.conflict.handledFocused.border': alphaOf(st.ok, 0.7),
    'mergeEditor.conflict.handled.minimapOverViewRuler': st.ok,
    'mergeEditor.conflict.unhandled.minimapOverViewRuler': st.warn,
    'mergeEditor.conflictingLines.background': alphaOf(st.warn, 0.16),

    'peekView.border': acc,
    'peekViewEditor.background': mixOf(bg, elev, 0.5),
    'peekViewEditor.matchHighlightBackground': alphaOf(y.number, 0.3),
    'peekViewEditor.matchHighlightBorder': '#00000000',
    'peekViewEditorGutter.background': mixOf(bg, elev, 0.5),
    'peekViewEditorStickyScroll.background': mixOf(bg, elev, 0.5),
    'peekViewResult.background': elev,
    'peekViewResult.fileForeground': fg,
    'peekViewResult.lineForeground': dim,
    'peekViewResult.matchHighlightBackground': alphaOf(y.number, refK),
    'peekViewResult.selectionBackground': over,
    'peekViewResult.selectionForeground': fg,
    'peekViewTitle.background': elev,
    'peekViewTitleLabel.foreground': fg,
    'peekViewTitleDescription.foreground': dim,

    'notificationCenter.border': line2,
    'notificationCenterHeader.background': over,
    'notificationCenterHeader.foreground': legible(dim, over, 4.6),
    'notificationToast.border': line2,
    'notifications.background': elev,
    'notifications.foreground': fg,
    'notifications.border': line,
    'notificationLink.foreground': [elev, ...t.glass].reduce((x, g) => readsOn(x, g, 4.5), t.linkSource),
    'notificationsErrorIcon.foreground': st.error,
    'notificationsWarningIcon.foreground': st.warn,
    'notificationsInfoIcon.foreground': st.info,

    'debugToolBar.background': elev,
    'debugToolBar.border': line2,
    'debugIcon.breakpointForeground': st.error,
    'debugIcon.breakpointDisabledForeground': faint,
    'debugIcon.breakpointUnverifiedForeground': faint,
    'debugIcon.breakpointCurrentStackframeForeground': st.warn,
    'debugIcon.breakpointStackframeForeground': dim,
    'debugIcon.startForeground': st.ok,
    'debugIcon.pauseForeground': y.func,
    'debugIcon.stopForeground': st.error,
    'debugIcon.disconnectForeground': st.error,
    'debugIcon.restartForeground': st.ok,
    'debugIcon.stepOverForeground': y.func,
    'debugIcon.stepIntoForeground': y.func,
    'debugIcon.stepOutForeground': y.func,
    'debugIcon.continueForeground': y.func,
    'debugIcon.stepBackForeground': y.func,
    'debugConsole.infoForeground': st.info,
    'debugConsole.warningForeground': st.warn,
    'debugConsole.errorForeground': st.error,
    'debugConsole.sourceForeground': dim,
    'debugConsoleInputIcon.foreground': acc,
    'debugExceptionWidget.background': mixOf(bg, st.error, 0.18),
    'debugExceptionWidget.border': st.error,
    // the debug views show their tokens on the raised surface, not on the editor
    // also the labels of a chat attachment's hover, on glass
    'debugTokenExpression.name': [elev, ...t.glass].reduce((x, g) => readsOn(x, g, 4.5), y.func),
    'debugTokenExpression.value': fg,
    'debugTokenExpression.string': readsOn(y.string, elev, 4.5),
    'debugTokenExpression.number': readsOn(y.number, elev, 4.5),
    'debugTokenExpression.boolean': readsOn(y.number, elev, 4.5),
    'debugTokenExpression.error': st.error,
    'debugTokenExpression.type': readsOn(y.type, elev, 4.5),
    'debugView.exceptionLabelBackground': st.error,
    'debugView.exceptionLabelForeground': onColor(st.error),
    'debugView.stateLabelBackground': over,
    'debugView.stateLabelForeground': fg,
    'debugView.valueChangedHighlight': alphaOf(y.func, 0.4),
    'editor.stackFrameHighlightBackground': alphaOf(st.warn, 0.16),
    'editor.focusedStackFrameHighlightBackground': alphaOf(st.ok, 0.16),
  };
}

function assistant(t) {
  const legible = t.legible;
  const { onColor, bg, elev, chrome: ch, over, fg, dim, faint, line, line2, acc, fill, onAcc, onFill, st, y, shadow, hoverOf, field, sliders } = t;
  // the frame 1.138 draws around a chat editor: solid while a request runs, dotted while a result
  // waits to be seen, dashed when the session waits for input. A chat editor sits on the editor,
  // the side bar or the chrome, so the status colour is lifted until it clears 3:1 on all 3.
  const frame = (c) => [bg, elev, ch].reduce((x, g) => legible(x, g, 3.0), c);
  return {
    'chat.requestBackground': elev,
    'chat.requestBorder': line2,
    'chat.requestBubbleBackground': over,
    'chat.requestBubbleHoverBackground': mixOf(over, fg, 0.06),
    'chat.statusBackground': t.hc ? bg : alphaOf(fg, 0.08),
    'chat.requestCodeBorder': line2,
    'chat.avatarBackground': over,
    'chat.avatarForeground': fg,
    'chat.slashCommandBackground': alphaOf(acc, 0.14),
    'chat.slashCommandForeground': legible(acc, mixOf(t.hard, acc, 0.16), 5.2),
    // also written on the glass hover of an agent session
    'chat.linesAddedForeground': t.glass.reduce((x, g) => readsOn(x, g, 4.5), st.added),
    'chat.linesRemovedForeground': t.glass.reduce((x, g) => readsOn(x, g, 4.5), st.deleted),
    'chat.editedFileForeground': st.modified,
    // on its row in the side bar or the customization editor, hovered or not
    'chat.mcpCompatibilityWarningForeground': t.handStatus ? st.warn : [elev, bg].flatMap((g) => [g, mix(g, fg, 0.06)]).reduce((x, g) => readsOn(x, g, 4.5), st.warn),
    'chat.findMatchBackground': alphaOf(y.number, 0.32),
    'chat.findMatchHighlightBackground': alphaOf(y.string, 0.22),
    'chat.thinkingShimmer': alphaOf(acc, 0.55),
    'chat.dictationActiveMicGlow': alphaOf(y.tag, 0.6),
    'chat.inputWorkingBorderColor1': y.keyword,
    'chat.checkpointSeparator': line2,
    'chat.sessionStateIndicator.inProgressBorder': frame(st.warn),
    'chat.sessionStateIndicator.unvisitedBorder': frame(st.ok),
    'chat.sessionStateIndicator.needsInputBorder': frame(st.error),
    'chat.workingProgressStableIconForeground': st.info,
    'chat.workingProgressInsidersIconForeground': st.ok,
    'chat.fusionBadgeGradientStart': t.hc ? '#00000000' : fill,
    'chat.fusionBadgeGradientEnd': t.hc ? '#00000000' : fill,

    'inlineChat.background': elev,
    'inlineChat.border': line2,
    'inlineChat.shadow': shadow,
    'inlineChatInput.background': field,
    'inlineChatInput.border': line2,
    'inlineChatInput.focusBorder': acc,
    'inlineChatInput.placeholderForeground': faint,
    'inlineChatDiff.inserted': alphaOf(st.added, 0.12),
    'inlineChatDiff.removed': alphaOf(st.deleted, 0.12),

    'agents.background': bg,
    'agentsDetail.background': bg,
    'agentsActivityBar.background': '#00000000',
    'agentsActivityBar.border': '#00000000',
    'agentsPanel.background': elev,
    'agentsPanel.border': line,
    'agentsPanel.foreground': fg,
    'agentsCIBanner.border': st.warn,
    'agentsCIBanner.iconForeground': st.warn,
    'agentsCIBanner.buttonBackground': st.warn,
    'agentsCIBanner.buttonForeground': onColor(st.warn),
    'agentsCIBanner.buttonHoverBackground': hoverOf(st.warn, 0.1),
    'agentsChatInput.background': field,
    'agentsChatInput.foreground': fg,
    'agentsChatInput.border': line2,
    'agentsChatInput.focusBorder': acc,
    'agentsChatInput.placeholderForeground': faint,
    'agentsNewSessionButton.background': fill,
    'agentsNewSessionButton.foreground': onFill,
    'agentsNewSessionButton.border': alphaOf(fg, 0.14),
    'agentsNewSessionButton.hoverBackground': hoverOf(fill, 0.12),
    'agentsMobileDiff.addedForeground': st.added,
    'agentsMobileDiff.modifiedForeground': st.modified,
    'agentsMobileDiff.deletedForeground': st.deleted,
    'editorOverviewRuler.agentFeedbackForeground': st.info,

    'inlineEdit.gutterIndicator.background': alphaOf(acc, 0.2),
    'inlineEdit.gutterIndicator.primaryBorder': acc,
    'inlineEdit.gutterIndicator.primaryForeground': onAcc,
    'inlineEdit.gutterIndicator.primaryBackground': acc,
    'inlineEdit.gutterIndicator.secondaryBorder': line2,
    'inlineEdit.gutterIndicator.secondaryForeground': dim,
    'inlineEdit.gutterIndicator.secondaryBackground': elev,
    'inlineEdit.modifiedBorder': alphaOf(st.modified, 0.6),
    'inlineEdit.modifiedBackground': alphaOf(st.modified, 0.08),
    'inlineEdit.modifiedChangedLineBackground': alphaOf(st.added, 0.1),
    'inlineEdit.modifiedChangedTextBackground': alphaOf(st.added, 0.2),
    'inlineEdit.originalBorder': alphaOf(st.deleted, 0.6),
    'inlineEdit.originalBackground': alphaOf(st.deleted, 0.08),
    'inlineEdit.originalChangedLineBackground': alphaOf(st.deleted, 0.1),
    'inlineEdit.originalChangedTextBackground': alphaOf(st.deleted, 0.2),

    'markdownAlert.note.foreground': st.info,
    'markdownAlert.tip.foreground': st.ok,
    'markdownAlert.important.foreground': y.keyword,
    'markdownAlert.warning.foreground': st.warn,
    'markdownAlert.caution.foreground': st.error,

    'testing.iconFailed': st.error,
    'testing.iconErrored': st.error,
    'testing.iconPassed': st.ok,
    'testing.iconQueued': st.warn,
    'testing.iconSkipped': faint,
    'testing.iconUnset': faint,
    'testing.runAction': st.ok,
    'testing.message.error.lineBackground': alphaOf(st.error, 0.14),
    'testing.message.error.badgeBackground': st.error,
    'testing.message.error.badgeBorder': '#00000000',
    'testing.message.error.badgeForeground': onColor(st.error),
    'testing.message.info.decorationForeground': st.info,
    'testing.message.info.lineBackground': alphaOf(st.info, 0.12),
    'testing.peekBorder': st.error,
    'testing.peekHeaderBackground': mixOf(bg, st.error, 0.14),
    'testing.messagePeekBorder': st.info,
    'testing.messagePeekHeaderBackground': mixOf(bg, st.info, 0.14),
    'testing.coveredBackground': alphaOf(st.ok, 0.14),
    'testing.coveredBorder': alphaOf(st.ok, 0.4),
    'testing.coveredGutterBackground': alphaOf(st.ok, 0.35),
    'testing.uncoveredBackground': alphaOf(st.error, 0.14),
    'testing.uncoveredBorder': alphaOf(st.error, 0.4),
    'testing.uncoveredGutterBackground': alphaOf(st.error, 0.3),
    'testing.uncoveredBranchBackground': alphaOf(st.warn, 0.22),
    'testing.coverCountBadgeBackground': fill,
    'testing.coverCountBadgeForeground': onFill,

    'notebook.editorBackground': bg,
    'notebook.cellBorderColor': cellFill(bg, fg, 9),
    'notebook.cellEditorBackground': cellFill(bg, fg, 2.2),
    'notebook.cellHoverBackground': '#00000000',
    'notebook.cellInsertionIndicator': acc,
    'notebook.cellStatusBarItemHoverBackground': alphaOf(fg, 0.1),
    'notebook.cellToolbarSeparator': cellFill(bg, fg, 9),
    'notebook.focusedCellBackground': '#00000000',
    'notebook.focusedCellBorder': acc,
    'notebook.focusedEditorBorder': acc,
    'notebook.inactiveFocusedCellBorder': line2,
    'notebook.inactiveSelectedCellBorder': line2,
    'notebook.outputContainerBackgroundColor': '#00000000',
    'notebook.outputContainerBorderColor': '#00000000',
    'notebook.selectedCellBackground': '#00000000',
    'notebook.selectedCellBorder': line2,
    'notebook.symbolHighlightBackground': alphaOf(y.type, 0.16),
    'notebookScrollbarSlider.background': sliders.rest,
    'notebookScrollbarSlider.hoverBackground': sliders.hover,
    'notebookScrollbarSlider.activeBackground': sliders.active,
    'notebookStatusErrorIcon.foreground': st.error,
    'notebookStatusRunningIcon.foreground': y.func,
    'notebookStatusSuccessIcon.foreground': st.ok,
    'notebookEditorOverviewRuler.runningCellForeground': y.func,

    'settings.headerForeground': fg,
    'settings.headerBorder': line,
    'settings.focusedRowBackground': alphaOf(fg, 0.04),
    'settings.focusedRowBorder': acc,
    'settings.rowHoverBackground': alphaOf(fg, 0.03),
    'settings.modifiedItemIndicator': acc,
    'settings.dropdownBackground': field,
    'settings.dropdownForeground': fg,
    'settings.dropdownBorder': line2,
    'settings.dropdownListBorder': line2,
    'settings.checkboxBackground': field,
    'settings.checkboxForeground': legible(acc, field, 5.0),
    'settings.checkboxBorder': line2,
    'settings.textInputBackground': field,
    'settings.textInputForeground': fg,
    'settings.textInputBorder': line2,
    'settings.numberInputBackground': field,
    'settings.numberInputForeground': y.number,
    'settings.numberInputBorder': line2,
    'settings.sashBorder': line2,
    'settings.settingsHeaderHoverForeground': fg,

    'charts.foreground': fg,
    'charts.lines': line2,
    'charts.red': st.error,
    'charts.blue': y.func,
    'charts.yellow': st.warn,
    'charts.orange': y.number,
    'charts.green': st.ok,
    'charts.purple': y.keyword,
    'confetti.color1': st.error,
    'confetti.color2': y.number,
    'confetti.color3': st.warn,
    'confetti.color4': st.ok,
    'confetti.color5': y.func,
    'confetti.color6': y.keyword,
    // the orange of the Agents window graphic on the Welcome page, beside the chart colours it is drawn in
    'agentsWindowGraphic.orange': y.number,

    'symbolIcon.arrayForeground': y.number,
    'symbolIcon.booleanForeground': y.number,
    'symbolIcon.classForeground': y.type,
    'symbolIcon.colorForeground': y.tag,
    'symbolIcon.constantForeground': y.number,
    'symbolIcon.constructorForeground': y.type,
    'symbolIcon.enumeratorForeground': y.number,
    'symbolIcon.enumeratorMemberForeground': y.number,
    'symbolIcon.eventForeground': y.tag,
    'symbolIcon.fieldForeground': y.prop,
    'symbolIcon.fileForeground': fg,
    'symbolIcon.folderForeground': dim,
    'symbolIcon.functionForeground': y.func,
    'symbolIcon.interfaceForeground': y.type,
    'symbolIcon.keyForeground': y.prop,
    'symbolIcon.keywordForeground': y.keyword,
    'symbolIcon.methodForeground': y.func,
    'symbolIcon.moduleForeground': y.type,
    'symbolIcon.namespaceForeground': y.type,
    'symbolIcon.nullForeground': y.number,
    'symbolIcon.numberForeground': y.number,
    'symbolIcon.objectForeground': y.type,
    'symbolIcon.operatorForeground': y.op,
    'symbolIcon.packageForeground': y.type,
    'symbolIcon.propertyForeground': y.prop,
    'symbolIcon.referenceForeground': y.func,
    'symbolIcon.snippetForeground': y.string,
    'symbolIcon.stringForeground': y.string,
    'symbolIcon.structForeground': y.type,
    'symbolIcon.textForeground': fg,
    'symbolIcon.typeParameterForeground': y.type,
    'symbolIcon.unitForeground': y.number,
    'symbolIcon.variableForeground': y.variable,

    'welcomePage.background': bg,
    'welcomePage.tileBackground': elev,
    'welcomePage.tileHoverBackground': over,
    'welcomePage.tileBorder': line,
    'welcomePage.progress.background': field,
    'welcomePage.progress.foreground': acc,
    'walkThrough.embeddedEditorBackground': mixOf(bg, elev, 0.5),
    'walkthrough.stepTitle.foreground': fg,

    'ports.iconRunningProcessForeground': st.ok,
    'searchEditor.textInputBorder': line2,
    'searchEditor.findMatchBackground': alphaOf(y.number, 0.24),
    'search.resultsInfoForeground': dim,
    'editorCommentsWidget.resolvedBorder': faint,
    'editorCommentsWidget.unresolvedBorder': st.warn,
    'editorCommentsWidget.rangeBorder': st.warn,
    'editorCommentsWidget.rangeBackground': alphaOf(st.warn, 0.08),
    'editorCommentsWidget.rangeActiveBackground': alphaOf(st.warn, 0.14),
    'editorCommentsWidget.replyInputBackground': elev,
    'commentsView.resolvedIcon': faint,
    'commentsView.unresolvedIcon': st.warn,
  };
}

export function buildColors(spec) {
  const t = tokens(spec);
  const all = { ...t.editor, ...chrome(t), ...controls(t), ...integrations(t), ...assistant(t), ...remainder(t), ...tail(t), ...addendum(t) };
  if (t.hc) applyHighContrast(all, t);
  else onGlass(all, t);
  findInTrees(all, t);
  marksOnCurrentLine(all, t);
  Object.assign(all, forkKeys(all, t));
  for (const k of Object.keys(all)) if (all[k] === undefined) delete all[k];
  return all;
}


function remainder(t) {
  const { onColor, elev, fg, dim, faint, line, line2, acc, fill, onFill, st, y } = t;
  const sym = {
    alias: y.variable, argument: y.param, branch: y.type, file: fg,
    folder: dim, inlineSuggestion: faint, method: y.func, option: y.keyword,
    optionValue: y.string, flag: y.keyword, symbolicLinkFile: y.type,
    symbolicLinkFolder: y.type, pullRequest: y.tag,
  };
  const out = {};
  for (const [k, v] of Object.entries(sym)) out[`terminalSymbolIcon.${k}Foreground`] = v;
  return {
    ...out,
    'editor.border': line,
    'editor.compositionBorder': acc,
    'editor.findMatchHighlightBorder': '#00000000',
    'editor.linkedEditingBackground': alphaOf(y.tag, 0.14),
    'editor.snippetTabstopHighlightBackground': t.hc ? alphaOf(acc, 0.16) : '#00000000',
    'editor.snippetTabstopHighlightBorder': alphaOf(t.legible(acc, t.bg, 3.0), 0.5),
    'editor.snippetFinalTabstopHighlightBackground': alphaOf(y.type, 0.16),
    'editor.snippetFinalTabstopHighlightBorder': y.type,
    // the placeholder of the editors in an input: the source control message, the chat input, inline chat, a comment reply
    'editor.placeholder.foreground': readsOn(faint, t.field, t.hc ? 4.5 : 3.2),
    'editorUnicodeHighlight.background': alphaOf(st.warn, 0.14),
    'editorUnicodeHighlight.border': st.warn,
    'editorGutter.addedSecondaryBackground': alphaOf(st.added, 0.5),
    'editorGutter.deletedSecondaryBackground': alphaOf(st.deleted, 0.5),
    'editorGutter.modifiedSecondaryBackground': alphaOf(st.modified, 0.5),
    'editorGutter.commentDraftGlyphForeground': dim,
    'button.secondaryBorder': line2,
    'surface.background': elev,
    'surface.foreground': fg,
    'surface.border': line2,
    'activityErrorBadge.background': st.error,
    'activityErrorBadge.foreground': onColor(st.error),
    'activityWarningBadge.background': st.warn,
    'activityWarningBadge.foreground': onColor(st.warn),
    'agentsBadge.background': fill,
    'agentsBadge.foreground': onFill,
    'agentsUnreadBadge.background': y.tag,
    'agentsUnreadBadge.foreground': onColor(y.tag),
  };
}

function tail(t) {
  const { bg, elev, over, fg, faint, line, line2, acc, st, y, highlight } = t;
  return {
    'actionBar.toggledBackground': alphaOf(acc, 0.22),
    'toolbar.hoverOutline': '#00000000',
    'agentStatusIndicator.background': alphaOf(fg, 0.05),
    'agentsBottomPanel.border': line,
    'agentsCard.border': line2,
    'agentsGradient.tintColor': acc,
    // the border of a hovered voice in the Voice Mode onboarding, which VS Code 1.144 derives from charts.blue
    'agentsVoice.speakingForeground': y.func,
    'browser.border': line2,
    'editor.inlineValuesBackground': alphaOf(y.number, 0.12),
    'editor.inlineValuesForeground': t.legible(mixOf(y.number, fg, 0.25), mixOf(t.hard, y.number, 0.12), 4.7),
    'editor.rangeHighlightBorder': '#00000000',
    'editor.symbolHighlightBorder': '#00000000',
    'editor.wordHighlightBorder': alphaOf(t.legible(y.func, t.bg, 3.0), 0.5),
    'editor.wordHighlightStrongBorder': alphaOf(t.legible(y.type, t.bg, 3.0), 0.5),
    'editor.wordHighlightTextBorder': alphaOf(t.legible(y.func, t.bg, 3.0), 0.5),
    'editorError.border': '#00000000',
    'editorWarning.border': '#00000000',
    'editorInfo.border': '#00000000',
    'editorHint.border': '#00000000',
    'editorMarkerNavigation.background': elev,
    'editorMarkerNavigationError.background': st.error,
    'editorMarkerNavigationWarning.background': st.warn,
    'editorMarkerNavigationInfo.background': st.info,
    'editorPane.background': bg,
    'editorStickyScrollGutter.background': bg,
    'peekViewEditorStickyScrollGutter.background': mixOf(bg, elev, 0.5),
    'editorSuggestWidget.focusOutline': acc,
    'mergeEditor.conflict.input1.background': alphaOf(y.type, 0.16),
    'mergeEditor.conflict.input2.background': alphaOf(y.func, 0.16),
    'outputViewStickyScroll.background': elev,
    'quickInputList.focusHighlightForeground': highlight,
    'scmGraph.historyItemHoverDefaultLabelBackground': over,
    'scmGraph.historyItemHoverDefaultLabelForeground': fg,
    'scrollbar.background': '#00000000',
    'searchEditor.findMatchBorder': alphaOf(y.number, 0.5),
    'terminal.initialHintForeground': faint,
    'terminalCommandGuide.foreground': alphaOf(acc, 0.4),
    'terminalStickyScroll.border': line,
    'terminalSymbolIcon.commitForeground': y.number,
    'terminalSymbolIcon.tagForeground': y.tag,
    'terminalSymbolIcon.stashForeground': y.keyword,
    'terminalSymbolIcon.remoteForeground': y.func,
    'terminalSymbolIcon.pullRequestDoneForeground': y.type,
    'terminalSymbolIcon.symbolText': fg,
    'textPreformat.border': line2,
  };
}

function addendum(t) {
  const { bg, elev, chrome, fg, dim, faint, ghost, line, line2, acc, fill, onFill, st, y, trio, dark, legible } = t;
  const a = (c, k) => alpha(c, k);
  const m = (x, yy, k) => mix(x, yy, k);
  // a failure from a stale run keeps the 3.0 of a mark on the editor and the side bar, still fainter than a fresh one
  let staleShare = 0.55;
  while (staleShare < 1 && [bg, elev].some((g) => contrast(m(bg, st.error, staleShare), g) < 3.0)) staleShare = Math.round(staleShare * 100 + 1) / 100;
  const guides = {};
  for (let i = 2; i <= 6; i++) {
    const hue = trio[(i - 1) % 3];
    guides[`editorIndentGuide.background${i}`] = a(hue, 0.22);
    guides[`editorIndentGuide.activeBackground${i}`] = a(hue, 0.55);
  }
  return {
    ...guides,
    'activeSessionView.background': elev,
    'activeSessionView.foreground': fg,
    'inactiveSessionView.background': chrome,
    'inactiveSessionView.foreground': dim,
    'agentFeedbackEditorWidget.background': elev,
    'agentFeedbackEditorWidget.border': line,
    'agentFeedbackInputWidget.border': line2,
    'agentSessionReadIndicator.foreground': faint,
    'agentSessionSelectedBadge.border': acc,
    'agentSessionSelectedUnfocusedBadge.border': line2,
    'agentsUpdateButton.downloadedBackground': m(bg, st.ok, 0.22),
    'agentsUpdateButton.downloadingBackground': m(bg, acc, 0.22),
    'chart.axis': line2,
    'chart.guide': line,
    'chart.line': acc,
    'chat.voiceGlowBaseColor': acc,
    'chat.voiceListeningGlow': a(acc, 0.5),
    // deprecated in VS Code 1.144; kept equal to the listening glow, as tools/deprecated.mjs says
    'chat.voiceSpeakingGlow': a(acc, 0.5),
    'checkbox.disabled.background': m(bg, fg, 0.06),
    'checkbox.disabled.foreground': ghost,
    'commandCenter.inactiveForeground': faint,
    'editor.findRangeHighlightBorder': a(y.number, 0.34),
    'editor.inactiveLineHighlightBackground': washAlpha(fg, bg, dark ? 0.03 : 0.022, 2.0),
    'editorMarkerNavigationError.headerBackground': m(bg, st.error, 0.14),
    'editorMarkerNavigationWarning.headerBackground': m(bg, st.warn, 0.14),
    'editorMarkerNavigationInfo.headerBackground': m(bg, st.info, 0.14),
    'editorMinimap.inlineChatInserted': a(st.added, 0.5),
    'editorMultiCursor.primary.background': bg,
    'editorMultiCursor.secondary.background': bg,
    'editorBracketMatch.foreground': legible(y.string, composite(t.editor['editorBracketMatch.background'], bg), 4.6),
    // not painted by VS Code 1.144; the speaking colour at 8%, as its default
    'agentsVoice.speakingBackground': a(y.func, 0.08),
    'editorOverviewRuler.commentForeground': a(y.comment, 0.7),
    'editorOverviewRuler.commentDraftForeground': a(y.comment, 0.45),
    'editorOverviewRuler.commentUnresolvedForeground': a(st.warn, 0.7),
    'editorOverviewRuler.currentContentForeground': a(y.type, 0.6),
    'editorOverviewRuler.incomingContentForeground': a(y.func, 0.6),
    'editorOverviewRuler.commonContentForeground': a(faint, 0.6),
    'extensionIcon.privateForeground': y.tag,
    'git.blame.editorDecorationForeground': ghost,
    'inlineChat.foreground': fg,
    'inlineEdit.gutterIndicator.successfulBackground': st.ok,
    'inlineEdit.gutterIndicator.successfulBorder': st.ok,
    'inlineEdit.gutterIndicator.successfulForeground': t.onColor(st.ok),
    'inlineEdit.tabWillAcceptModifiedBorder': acc,
    'inlineEdit.tabWillAcceptOriginalBorder': line2,
    'interactive.activeCodeBorder': acc,
    'interactive.inactiveCodeBorder': line,
    'mcpIcon.starForeground': st.warn,
    'panelTitleBadge.background': fill,
    'panelTitleBadge.foreground': onFill,
    'sideBySideEditor.horizontalBorder': line,
    'sideBySideEditor.verticalBorder': line,
    'simpleFindWidget.sashBorder': line2,
    'strongForeground': fg,
    'terminal.findMatchHighlightBorder': a(y.number, 0.4),
    'terminalOverviewRuler.border': line,
    'testing.coveredMinimapBackground': a(st.ok, 0.45),
    'testing.uncoveredMinimapBackground': a(st.warn, 0.45),
    'testing.iconErrored.retired': m(bg, st.error, staleShare),
    'testing.iconFailed.retired': m(bg, st.error, staleShare),
    'testing.iconPassed.retired': m(bg, st.ok, 0.55),
    'testing.iconQueued.retired': m(bg, st.warn, 0.55),
    'testing.iconSkipped.retired': ghost,
    'testing.iconUnset.retired': ghost,
    'window.activeBorder': line2,
    'window.inactiveBorder': line,
  };
}

function gitDecorations(t) {
  const { st, y, ansi } = t;
  let ignored = t.faint;
  if (deltaE(ignored, st.modified) < 9) {
    const [L, , h] = hex2lch(ignored);
    ignored = lch2hex(L, 0, h).toUpperCase();
    if (deltaE(ignored, st.modified) < 9) ignored = t.ghost;
  }
  const taken = [st.added, st.modified, st.deleted, st.conflict, ignored];
  const roles = ['tag', 'type', 'func', 'keyword', 'string', 'number'].map((k) => y[k]);
  const vivid = roles.filter((c) => hex2lch(c)[1] >= 15);
  const pool = vivid.length ? vivid : roles;
  const ansiPool = ansi ? ['blue', 'magenta', 'cyan', 'yellow', 'green', 'red'].map((k) => ansi[k]) : [];
  const apartFrom = (c, used) => Math.min(...used.map((u) => deltaE(c, u)));
  const name = (c) => t.letterOn(t.nameGrounds.reduce((x, g) => readsOn(x, g, 4.5), c), t.nameGrounds);
  // a renamed file or a submodule also has to stand apart from the plain names beside it, as it is written
  const fits = (c) => deltaE(name(c), t.sideText) >= 10;
  const pick = (used) => {
    const scored = pool.map((c) => ({ c, near: apartFrom(c, used) }))
      .sort((a, b) => b.near - a.near);
    const top = scored.find((x) => x.near >= 10 && fits(x.c));
    if (top) return top.c;
    for (const c of ansiPool) if (apartFrom(c, used) >= 10 && fits(c)) return c;
    const [L, C, h] = hex2lch(scored[0].c);
    for (const dL of [14, -14, 26, -26]) {
      const cand = lch2hex(Math.min(96, Math.max(6, L + dL)), C, h).toUpperCase();
      if (apartFrom(cand, used) >= 10 && fits(cand)) return cand;
    }
    for (let turn = 30; turn <= 330; turn += 30) {
      const cand = lch2hex(L, Math.max(C, 30), (h + turn) % 360).toUpperCase();
      if (Math.min(...used.map((u) => deltaE(cand, u))) >= 12 && fits(cand)) return cand;
    }
    return scored[0].c;
  };
  const renamed = pick(taken);
  const submodule = pick([...taken, renamed]);
  // hand placed status colours stay as their palette writes them
  const status = (c) => (t.handStatus ? c : name(c));
  return {
    'gitDecoration.addedResourceForeground': status(st.added),
    'gitDecoration.untrackedResourceForeground': status(st.added),
    'gitDecoration.modifiedResourceForeground': status(st.modified),
    'gitDecoration.stageModifiedResourceForeground': status(st.modified),
    'gitDecoration.deletedResourceForeground': status(st.deleted),
    'gitDecoration.stageDeletedResourceForeground': status(st.deleted),
    'gitDecoration.conflictingResourceForeground': status(st.conflict),
    'gitDecoration.ignoredResourceForeground': ignored,
    'gitDecoration.renamedResourceForeground': name(renamed),
    'gitDecoration.submoduleResourceForeground': name(submodule),
  };
}

function depthRamp(roles, bg, dark, ansi) {
  let min = 999;
  for (let i = 0; i < roles.length; i++) for (let j = i + 1; j < roles.length; j++) min = Math.min(min, deltaE(roles[i], roles[j]));
  if (min >= 8) return roles;
  const chroma = Math.max(...roles.map((c) => hex2lch(c)[1]));
  if (chroma < 14) {
    const [, , h] = hex2lch(roles[0]);
    const c6 = Math.min(chroma, 6);
    const hi = lightnessFor(13.0, bg), lo = lightnessFor(3.2, bg);
    const step = (hi - lo) / 5 > 0 ? 0.25 : -0.25;
    const out = [lch2hex(hi, c6, h).toUpperCase()];
    for (let L = hi; out.length < 6; L -= step) {
      if ((step > 0 && L < lo) || (step < 0 && L > lo)) break;
      const cand = lch2hex(L, c6, h).toUpperCase();
      const need = 6 - out.length;
      const room = Math.abs(L - lo);
      if (deltaE(cand, out[out.length - 1]) >= 6 || room <= Math.abs(step) * need) out.push(cand);
    }
    while (out.length < 6) out.push(lch2hex(lo, c6, h).toUpperCase());
    return out;
  }
  if (ansi) return [ansi.blue, ansi.green, ansi.yellow, ansi.red, ansi.magenta, ansi.cyan];
  const [L, C, h0] = hex2lch(roles.reduce((a, b) => (hex2lch(b)[1] > hex2lch(a)[1] ? b : a)));
  const target = dark ? Math.max(L, 62) : Math.min(L, 48);
  return [0, 1, 2, 3, 4, 5].map((n) => lch2hex(target, Math.max(C, 34), (h0 + n * 60) % 360).toUpperCase());
}

function ringLevel(colour, surfaces, target) {
  for (let i = 12; i < 20; i++) {
    const ring = alpha(colour, i / 20);
    if (surfaces.every((s) => contrast(composite(ring, s), s) >= target)) return i / 20;
  }
  return 1;
}

function apart(colour, ground, toward, minDE) {
  if (deltaE(colour, ground) >= minDE) return colour;
  for (let i = 1; i <= 20; i++) {
    const c = mix(colour, toward, i / 20);
    if (deltaE(c, ground) >= minDE) return c;
  }
  return toward;
}

// a hover that differs in hue at the ground's lightness, or further from the text; only when that is not enough
// does it step toward the texts written on it, as far as each keeps its floor
function tintAway(ground, hue, minDE, dark, texts) {
  const [L, C, h] = hex2lch(ground), ha = hex2lch(hue)[2], y0 = relLum(ground);
  let best = ground, most = 0;
  for (const side of [1, -1]) for (let dL = 0; dL <= 12; dL += 0.25) for (let k = 0; k <= 40; k += 0.25) {
    const a = C * Math.cos((h * Math.PI) / 180) + k * Math.cos((ha * Math.PI) / 180), b = C * Math.sin((h * Math.PI) / 180) + k * Math.sin((ha * Math.PI) / 180);
    const Lt = L + (dark ? -1 : 1) * side * dL, Ct = Math.hypot(a, b), c = lch2hex(Lt, Ct, ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360);
    const [L2, C2] = hex2lch(c);
    if (Math.abs(L2 - Lt) >= 0.6 || Math.abs(C2 - Ct) >= 0.8) continue;
    if (side === 1 ? (dark ? relLum(c) > y0 : relLum(c) < y0) : texts.some(([t, f]) => contrast(t, c) < f)) continue;
    const d = deltaE(c, ground);
    if (d >= minDE) return c.toUpperCase();
    if (d > most) { most = d; best = c; }
  }
  return best.toUpperCase();
}

// steps of the original colour away from the ground's lightness; the other way only when that side cannot read
function away(colour, ground, reads, steps) {
  const walk = (up) => {
    let c = colour;
    for (let i = 1; i <= steps && !reads(c); i++) c = up ? lighten(colour, i / 100) : darken(colour, i / 100);
    return c;
  };
  const first = walk(relLum(colour) > relLum(ground));
  if (reads(first)) return first;
  const second = walk(relLum(colour) <= relLum(ground));
  return reads(second) ? second : first;
}

// a colour VS Code writes as text on a surface, moved just enough to read there
function readsOn(colour, ground, target) {
  return away(colour, ground, (c) => contrast(c, ground) >= target, 95);
}

// a colour VS Code writes at a share of its strength (Settings descriptions at 90%, the command center's workspace name at 60%),
// moved until that share reads
function faded(colour, ground, share, target) {
  return away(colour, ground, (c) => contrast(mix(ground, c, share), ground) >= target, 90);
}

// VS Code writes white text on this colour, so it darkens just until white reads at 4.5
function underWhite(colour) {
  let c = colour;
  for (let i = 1; i <= 90 && contrast('#ffffff', c) < 4.5; i++) c = darken(colour, i / 100);
  return c;
}

function reach(colour, ground, toward, minDE) {
  if (deltaE(colour, ground) >= minDE) return colour;
  for (let i = 1; i <= 200; i++) {
    const c = mix(colour, toward, i / 200);
    if (deltaE(c, ground) >= minDE) return c;
  }
  return toward;
}

function presence(ground, toward, start, minDE) {
  for (let i = Math.round(start * 200); i <= 100; i++) {
    const c = mix(ground, toward, i / 200);
    if (deltaE(c, ground) >= minDE) return c;
  }
  return mix(ground, toward, 0.5);
}

function washAlpha(colour, ground, start, minDE) {
  for (let i = Math.round(start * 200); i <= 100; i++) {
    if (deltaE(composite(alpha(colour, i / 200), ground), ground) >= minDE) return alpha(colour, i / 200);
  }
  return alpha(colour, 0.5);
}

function sliderTone(bg, fg, target) {
  let out = bg;
  for (let i = 2; i <= 90; i++) {
    out = mix(bg, fg, i / 100);
    if (contrast(out, bg) >= target) return out;
  }
  return out;
}

function cellFill(bg, fg, target = 3.0) {
  let out = bg;
  for (let i = 2; i <= 60; i++) {
    out = mix(bg, fg, i / 200);
    if (deltaE(out, bg) >= target) return out;
  }
  return out;
}

function mergeSides(t) {
  const { y, bg, dark, legible } = t;
  const pool = [y.type, y.func, y.keyword, y.string, y.number, y.tag].filter(Boolean);
  const chroma = Math.max(...pool.map((c) => hex2lch(c)[1]));

  let current, incoming;
  if (chroma < 16) {
    const [Lb, , hb] = hex2lch(bg);
    const away = dark ? 1 : -1;
    current = lch2hex(Math.min(96, Math.max(6, Lb + away * 34)), Math.min(chroma, 8), hb);
    incoming = lch2hex(Math.min(96, Math.max(6, Lb + away * 68)), Math.min(chroma, 8), hb);
  } else {
    current = legible(pool[0], bg, 3.0);
    for (const cand of pool.slice(1)) {
      const lifted = legible(cand, bg, 3.0);
      if (deltaE(lifted, current) >= 30) { incoming = lifted; break; }
    }
    if (!incoming) {
      const [L, C, h] = hex2lch(current);
      for (let turn = 120; turn <= 240; turn += 20) {
        const cand = legible(lch2hex(L, Math.max(C, 34), (h + turn) % 360), bg, 3.0);
        if (deltaE(cand, current) >= 30) { incoming = cand; break; }
      }
    }
    if (!incoming) incoming = legible(y.func, bg, 3.0);
  }

  const faint = [y.comment, y.keyword, y.string, y.func, y.type, y.number, y.tag].filter(Boolean);
  const reads = (ground) => Math.min(...faint.map((c) => contrast(c, ground)));
  const SEPARATION = 12, PRESENCE = 9, FLOOR = 3.0;

  const fit = (current, incoming) => {
    let contentK = 0;
    for (let i = 6; i <= 40; i++) {
      const cg = composite(alpha(current, i / 100), bg), ig = composite(alpha(incoming, i / 100), bg);
      if (Math.min(reads(cg), reads(ig)) < FLOOR) break;
      contentK = i / 100;
      if (deltaE(cg, ig) >= SEPARATION && Math.min(deltaE(cg, bg), deltaE(ig, bg)) >= PRESENCE) break;
    }
    if (!contentK) contentK = 0.06;
    let headerK = contentK;
    const headerCap = Math.min(contentK * 1.6, 0.5);
    for (let i = Math.round(contentK * 100) + 1; i / 100 <= headerCap; i++) {
      const cg = composite(alpha(current, i / 100), bg), ig = composite(alpha(incoming, i / 100), bg);
      if (Math.min(reads(cg), reads(ig)) < FLOOR) break;
      headerK = i / 100;
    }
    return { current, incoming, contentK, headerK, sep: deltaE(composite(alpha(current, contentK), bg), composite(alpha(incoming, contentK), bg)) };
  };
  let sides = fit(current, incoming);
  // sides that cannot stand 8 dE apart in the theme's own colours take a warm and a cool tint
  if (sides.sep < 8) {
    const L = Math.min(96, Math.max(6, hex2lch(bg)[0] + (dark ? 40 : -40)));
    sides = fit(lch2hex(L, 18, 60), lch2hex(L, 18, 250));
  }

  // the common ancestor block of a diff3 conflict is the faint text at the same strength, eased off until code reads on it
  const ease = (k) => { let x = k; while (x > 0.06 && reads(composite(alpha(t.faint, x), bg)) < FLOOR) x = Math.round(x * 100 - 1) / 100; return x; };
  return { current: sides.current, incoming: sides.incoming, contentK: sides.contentK, headerK: sides.headerK, commonContentK: ease(sides.contentK), commonHeaderK: ease(sides.headerK) };
}

function bracketTrio(t) {
  const { y, bg, legible, declared } = t;
  if (declared && declared.length >= 3) return declared.slice(0, 3);
  const seeds = [y.keyword, y.func, y.type, y.string, y.number, y.tag].filter(Boolean);
  const out = [];
  for (const seed of seeds) {
    const cand = legible(seed, bg, 4.0);
    if (out.every((c) => deltaE(c, cand) >= 12)) out.push(cand);
    if (out.length === 3) break;
  }
  while (out.length < 3) {
    const [L, C, h] = hex2lch(out[out.length - 1] || y.keyword);
    const turn = 60 * out.length;
    out.push(legible(lch2hex(L, Math.max(C, 22), (h + turn) % 360), bg, 4.0));
  }
  return out;
}

function softStatus(c, cap = 46) {
  const [L, C, h] = hex2lch(c);
  return C <= cap ? c : lch2hex(L, cap, h);
}

function diffWashes(t) {
  const { st, bg, y } = t;
  const syntax = [y.keyword, y.string, y.func, y.type, y.number, y.tag, y.op].filter(Boolean);
  const LINE = 0.10, TEXT = 0.21;
  const SYNTAX_RESCUE = 3.4, COMMENT_RESCUE = 3.2;

  const at = (scale) => {
    const lineK = LINE * scale, textK = TEXT * scale;
    const insLine = alpha(st.added, lineK), delLine = alpha(st.deleted, lineK);
    const grounds = [composite(insLine, bg), composite(delLine, bg)];
    const insText = alpha(st.added, textK), delText = alpha(st.deleted, textK);
    grounds.push(composite(insText, grounds[0]), composite(delText, grounds[1]));
    return {
      insLine, delLine, insText, delText,
      syntax: Math.min(...grounds.flatMap((g) => syntax.map((c) => contrast(c, g)))),
      comment: y.comment ? Math.min(...grounds.map((g) => contrast(y.comment, g))) : 99,
    };
  };

  let pick = at(1);
  for (let i = 20; i >= 8; i--) {
    pick = at(i / 20);
    if (pick.syntax >= SYNTAX_RESCUE && pick.comment >= COMMENT_RESCUE) break;
  }

  return {
    'diffEditor.insertedLineBackground': pick.insLine,
    'diffEditor.removedLineBackground': pick.delLine,
    'diffEditor.insertedTextBackground': pick.insText,
    'diffEditor.removedTextBackground': pick.delText,
    'diffEditor.insertedTextBorder': '#00000000',
    'diffEditor.removedTextBorder': '#00000000',
  };
}

// Insiders draws its frosted glass at 80% by default over what lies under it, and that can be a wash the theme paints: a selection,
// the changed words of a diff, a merge or an inline edit, a hovered request, an exception, a search match as a 12px blur keeps it,
// with the text in it. The text the glass carries keeps its floor there too, also on the rows and tints it sits on
const GLASS_TEXT = [['quickInput.foreground', 4.5], ['menu.foreground', 4.5], ['editorHoverWidget.foreground', 4.5], ['editorWidget.foreground', 4.5],
  ['notifications.foreground', 4.5], ['foreground', 4.5], ['editor.foreground', 4.5], ['descriptionForeground', 4.0], ['list.highlightForeground', 4.5],
  ['textLink.foreground', 4.5], ['textLink.activeForeground', 4.5], ['notificationLink.foreground', 4.5], ['errorForeground', 4.5],
  ['chat.linesAddedForeground', 4.5], ['chat.linesRemovedForeground', 4.5], ['debugTokenExpression.name', 4.5],
  ['scmGraph.historyItemHoverAdditionsForeground', 4.5], ['scmGraph.historyItemHoverDeletionsForeground', 4.5],
  ['problemsWarningIcon.foreground', 4.5], ['problemsInfoIcon.foreground', 4.5], ['icon.foreground', 3.0], ['extensionIcon.verifiedForeground', 3.0],
  ['notificationsErrorIcon.foreground', 3.0], ['notificationsWarningIcon.foreground', 3.0], ['notificationsInfoIcon.foreground', 3.0]];
const tintOf = (k, share) => (all, g) => mix(g, composite(all[k], g), share);
const GLASS_WASHED = [['descriptionForeground', 4.0, 'list.hoverBackground'], ['descriptionForeground', 4.0, tintOf('foreground', 0.10)],
  ['descriptionForeground', 4.0, 'textCodeBlock.background'], ['problemsWarningIcon.foreground', 4.5, 'list.hoverBackground'],
  ['problemsInfoIcon.foreground', 4.5, 'list.hoverBackground'], ['textLink.foreground', 4.5, 'textCodeBlock.background'],
  ['textLink.foreground', 4.5, 'editorHoverWidget.statusBarBackground']];

function onGlass(all, t) {
  const eb = all['editor.background'], side = all['sideBar.background'], term = all['terminal.background'];
  const on = (k, base) => composite(all[k], base);
  const word = (k, base) => mix(base, on(k, base), 0.55);
  // the minimap draws the lines of a selection at half its alpha
  const minimap = mix(eb, all['minimap.selectionHighlight'].slice(0, 7), parse(all['minimap.selectionHighlight']).a * 0.5);
  const washes = [on('editor.selectionBackground', eb), on('editor.inactiveSelectionBackground', eb), minimap,
    ...['inserted', 'removed'].map((d) => composite(all[`diffEditor.${d}TextBackground`], on(`diffEditor.${d}LineBackground`, eb))),
    composite(all['mergeEditor.change.word.background'], on('mergeEditor.change.background', eb)),
    ...['modified', 'original'].map((s) => composite(all[`inlineEdit.${s}ChangedTextBackground`], on(`inlineEdit.${s}ChangedLineBackground`, eb))),
    on('debugExceptionWidget.background', eb), on('testing.coveredBackground', eb), on('testing.uncoveredBackground', eb),
    ...['chat.requestBubbleBackground', 'chat.requestBubbleHoverBackground', 'list.activeSelectionBackground', 'list.inactiveSelectionBackground'].map((k) => on(k, side)),
    on('terminal.selectionBackground', term), on('terminal.inactiveSelectionBackground', term),
    word('editor.findMatchBackground', eb), word('terminal.findMatchBackground', term)];
  const grounds = [...t.glass, ...washes.flatMap((w) => [w, mix(w, t.fg, 0.12)]).map((w) => mix(w, t.elev, 0.8))];
  for (const [k, floor] of GLASS_TEXT) all[k] = grounds.reduce((x, g) => readsOn(x, g, floor), all[k]);
  for (const [k, floor, wash] of GLASS_WASHED) all[k] = grounds.reduce((x, g) => readsOn(x, typeof wash === 'function' ? wash(all, g) : composite(all[wash], g), floor), all[k]);
}

// a find in a tree (Explorer, SCM, Outline, Debug) unsets the colour of the matched letters, so they keep the name's own colour on
// the filter match wash, on every row: the wash eases off until plain names read 4.5 and decorated names 3.0 (4.5 in high contrast)
function findInTrees(all, t) {
  const sb = all['sideBar.background'], hex = all['list.filterMatchBackground'].slice(0, 7);
  const rows = [[null, 'sideBar.foreground'], ['list.hoverBackground', 'list.hoverForeground'], ['list.inactiveSelectionBackground', 'list.inactiveSelectionForeground'],
    ['list.inactiveFocusBackground', 'sideBar.foreground'], ['list.focusBackground', 'list.focusForeground'], ['list.activeSelectionBackground', 'list.activeSelectionForeground']];
  const decorated = [...['added', 'modified', 'deleted', 'renamed', 'stageModified', 'stageDeleted', 'untracked', 'conflicting', 'submodule'].map((s) => `gitDecoration.${s}ResourceForeground`),
    'list.errorForeground', 'list.warningForeground'];
  const reads = (a) => rows.every(([row, text]) => {
    const g = composite(alpha(hex, a), row && all[row] ? composite(all[row], sb) : sb);
    return contrast(composite(all[text] || all['sideBar.foreground'], g), g) >= 4.5 && decorated.every((k) => contrast(composite(all[k], g), g) >= (t.hc ? 4.5 : 3.0));
  });
  let a = parse(all['list.filterMatchBackground']).a;
  while (a > 0.1 && !reads(a)) a = Math.round(a * 100 - 1) / 100;
  all['list.filterMatchBackground'] = alpha(hex, a);
}

// marks that lie on the cursor's line, so over the current line, focused or not: the frame of a stopped program, a symbol Go to
// Symbol reveals, the active comment thread, coverage, a failed test's line, and the bracket beside the cursor in its pair colours
function marksOnCurrentLine(all, t) {
  const { y } = t, eb = all['editor.background'], code = [y.comment, y.keyword, y.func, y.string, y.type, y.number, y.tag].filter(Boolean);
  const brackets = [1, 2, 3, 4, 5, 6].map((i) => all[`editorBracketHighlight.foreground${i}`]).filter(Boolean);
  const grounds = [eb, ...['editor.lineHighlightBackground', 'editor.inactiveLineHighlightBackground'].map((k) => composite(all[k], eb))];
  for (const k of ['editor.stackFrameHighlightBackground', 'editor.focusedStackFrameHighlightBackground', 'editor.symbolHighlightBackground',
    'editorCommentsWidget.rangeActiveBackground', 'testing.coveredBackground', 'testing.uncoveredBackground', 'testing.message.error.lineBackground', 'editorBracketMatch.background']) {
    const hex = all[k].slice(0, 7), texts = k === 'editorBracketMatch.background' ? brackets : code;
    let a = parse(all[k]).a;
    if (a >= 1) continue;
    while (a > 0.05 && grounds.some((g) => texts.some((c) => contrast(c, composite(alpha(hex, a), g)) < 3.0))) a = Math.round(a * 100 - 1) / 100;
    all[k] = alpha(hex, a);
  }
}

function forkKeys(all, t) {
  const { st, fg, acc, bg, elev, strip, faint, dim, y, legible, onColor } = t;
  const on = (c, grounds, target) => grounds.reduce((x, g) => readsOn(x, g, target), c);
  const hueOf = (c) => hex2lch(c)[2];
  const nearest = (h) => [y.keyword, y.func, y.string, y.type, y.number, y.tag].reduce((a, b) => (Math.abs(((hueOf(b) - h + 540) % 360) - 180) > Math.abs(((hueOf(a) - h + 540) % 360) - 180) ? b : a));
  const fill = on(y.func, [bg, elev], 3.0);
  // Devin writes a session's status on its quick pick rows, focused or hovered: the focus and hover fills, or the restyled rows' tint of the
  // foreground taken halfway to black or white at 6% (5% on dark)
  const qi = all['quickInput.background'];
  const quickRows = [qi, mix(qi, mix(all.foreground, t.dark ? '#ffffff' : '#000000', 0.5), t.dark ? 0.05 : 0.06), composite(all['quickInputList.focusBackground'], qi), composite(all['list.hoverBackground'], qi)];
  // Cursor shows its watermark at half opacity, so the colour moves toward the text end until half of it reads 3.0
  const half = (c) => contrast(mix(bg, c, 0.5), bg);
  // Void marks an edited line with these washes alone, so they take the strength of a changed word in the diff editor,
  // as far as the code on them keeps the floors of a diff
  const syntax = [y.keyword, y.string, y.func, y.type, y.number, y.tag, y.op].filter(Boolean);
  const voidWash = (line, text) => {
    const reads = (w) => Math.min(...syntax.map((c) => contrast(c, composite(w, bg)))) >= 3.4 && (!y.comment || contrast(y.comment, composite(w, bg)) >= 3.2);
    let a8 = Math.floor((1 - (1 - parse(line).a) * (1 - parse(text).a)) * 255);
    while (a8 > 1 && !reads(alpha(line.slice(0, 7), a8 / 255))) a8--;
    return alpha(line.slice(0, 7), a8 / 255);
  };
  let watermark = fg;
  for (let i = 1; i <= 100 && half(watermark) < 3.0; i++) watermark = mix(fg, relLum(bg) < 0.5 ? '#ffffff' : '#000000', i / 100);
  return {
    'diffEditor.windsurfRemovedTextBackground': alpha(st.deleted, 0.12),
    'void.greenBG': voidWash(all['diffEditor.insertedLineBackground'], all['diffEditor.insertedTextBackground']),
    'void.redBG': voidWash(all['diffEditor.removedLineBackground'], all['diffEditor.removedTextBackground']),
    'inlineDiffToolbar.hotkeyBackground': all['button.background'],
    'inlineDiffToolbar.hotkeyForeground': all['button.foreground'],
    accent: all['textLink.foreground'],
    'walkthroughActivityBarBadge.background': all['activityBarBadge.background'],
    'positronActionBar.textInputSelectionBackground': all['button.background'],
    'positronActionBar.textInputSelectionForeground': all['button.foreground'],
    'positronModalDialog.textInputSelectionBackground': all['button.background'],
    'positronModalDialog.textInputSelectionForeground': all['button.foreground'],
    'positronDataGrid.cursorBorder': all.focusBorder,
    'positronDataGrid.selectionBorder': all.focusBorder,
    'positronDataGrid.selectionInnerBorder': alpha(all.focusBorder, parse(all.focusBorder).a * 0.5),
    // the grid lays its selection over the cell text, so an opaque high contrast selection is thinned to 30%
    'positronDataGrid.selectionBackground': parse(all['editor.selectionBackground']).a < 1 ? all['editor.selectionBackground'] : alpha(all['editor.selectionBackground'], 0.3),
    'positronRuntime.stateIconActive': st.info,
    'positronRuntime.stateIconIdle': st.added,
    'positronRuntime.stateIconDisconnected': st.deleted,
    'positronActionBar.textInputBackground': all['input.background'],
    'positronActionBar.textInputBorder': all['input.border'],
    'positronActionBar.separator': all['editorWidget.border'],
    'positronModalDialog.textInputBackground': all['input.background'],
    'positronModalDialog.textInputBorder': all['input.border'],
    'positronModalDialog.separator': all['editorWidget.border'],
    'positronModalDialog.buttonDestructiveForeground': onColor(all.errorForeground),
    'positronCheckbox.background': all['checkbox.background'],
    'positronCheckbox.border': all['checkbox.border'],
    'positronCheckbox.foreground': all['checkbox.foreground'],
    'positronToolTip.background': all['editorHoverWidget.background'],
    'positronToolTip.border': all['editorHoverWidget.border'],
    'positronConsole.traceBackground': alpha(fg, 0.05),
    'positronNotebook.cellFooterForeground': all.descriptionForeground,
    'positronDataExplorer.invalidFilterBackground': all['inputValidation.errorBackground'],
    'positronSplitterExpandCollapseButton.foreground': legible(acc, bg, 3.0),
    'diffEditor.insertedTextBackgroundFallback': all['diffEditor.insertedTextBackground'],
    'diffEditor.removedTextBackgroundFallback': all['diffEditor.removedTextBackground'],
    'diffEditor.insertedTextBackgroundDarker': all['diffEditor.insertedTextBackground'],
    'diffEditor.insertedTextBackgroundLighter': all['diffEditor.insertedTextBackground'],
    'diffEditor.removedTextBackgroundDarker': all['diffEditor.removedTextBackground'],
    'diffEditor.removedTextBackgroundLighter': all['diffEditor.removedTextBackground'],
    'windsurf.sessionStatus.orange': on(st.warn, quickRows, 4.5),
    'windsurf.sessionStatus.green': on(st.ok, quickRows, 4.5),
    'windsurf.sessionStatus.blue': on(st.info, quickRows, 4.5),
    'windsurf.sessionStatus.red': on(st.error, quickRows, 4.5),
    'windsurf.sessionStatus.purple': on(nearest(300), quickRows, 4.5),
    'icube.colorGrayText': all.descriptionForeground,
    'icube.colorTextGray': all.descriptionForeground,
    'icube--text-text-secondary': all.descriptionForeground,
    'tab.worktreeBorder': on(st.warn, [bg, strip], 3.0),
    'editorWatermark.foreground': watermark,
    'positronDataExplorer.sparklineFill': fill,
    'positronDataExplorer.sparklineStroke': on(fill, [bg, elev], 4.5),
    'positronDataExplorer.sparklineHover': on(y.number, [bg, elev], 3.0),
    'positronDataExplorer.sparklineAxis': faint,
    'positronDataExplorer.columnNullPercentGraphBackgroundFill': on(st.error, [bg, elev], 3.0),
    'positronDataExplorer.columnNullPercentGraphBackgroundStroke': dim,
    'positronDataExplorer.columnNullPercentGraphIndicatorFill': faint,
  };
}

function lightnessFor(cr, bg) {
  const Yb = relLum(bg);
  const Y = Yb < 0.5 ? cr * (Yb + 0.05) - 0.05 : (Yb + 0.05) / cr - 0.05;
  const c = Math.min(1, Math.max(0, Y));
  return 116 * (c > 0.008856 ? Math.cbrt(c) : 7.787 * c + 16 / 116) - 16;
}

const HC = {
  dark: { border: '#6FC3DF', active: '#F38518', selection: '#F3F518', selectionFg: '#000000', ink: '#FFFFFF' },
  light: { border: '#0F4A85', active: '#006BBD', selection: '#0F4A85', selectionFg: '#FFFFFF', ink: '#000000' },
};

// borders the high contrast pass leaves as the family sets them, and why
const HC_KEEPS = {
  'editorOverviewRuler.border': "a quiet line beside the scrollbar, as in VS Code's own high contrast themes",
  'agentsActivityBar.border': "the docked activity bar of the Agents window sits inside the border of its pane, transparent as in VS Code's own high contrast defaults",
};
// borders whose colour says what happened keep the status colour the family gives them, as VS Code's HC defaults do
const MEANING = /^(agentsCIBanner\.border|debugExceptionWidget\.border|editorUnicodeHighlight\.border|inlineEdit\.(modified|original)Border|mergeEditor\.conflict\.\w+\.border)$/;

function applyHighContrast(all, t) {
  const c = HC[t.hc];
  for (const k of Object.keys(all)) {
    if (!/(\.border|Border)$/.test(k) || k in HC_KEEPS || MEANING.test(k)) continue;
    // focused and active borders take the active colour, and so do the session state frames, which ask for attention;
    // inactive and unfocused ones stay neutral as in VS Code's own defaults, but for the selected cell of an inactive notebook
    const passive = /inactive|Inactive|unfocused|Unfocused/.test(k) && k !== 'notebook.inactiveSelectedCellBorder';
    if (/focus|active|Active|sessionStateIndicator/.test(k) && !passive) { all[k] = c.active; continue; }
    all[k] = c.border;
  }
  // not named as a border, so the loop above skips it
  all['tab.divider'] = all['tab.border'];
  for (const s of ['Error', 'Warning', 'Info', 'Hint']) all[`editor${s}.border`] = all[`editor${s}.foreground`];
  all['diffEditor.insertedTextBorder'] = t.st.added;
  all['diffEditor.removedTextBorder'] = t.st.deleted;
  for (const k of ['list.focusOutline', 'list.focusAndSelectionOutline', 'listFilterWidget.outline', 'editorSuggestWidget.focusOutline', 'toolbar.hoverOutline']) all[k] = c.active;
  all.contrastBorder = c.border;
  all.contrastActiveBorder = c.active;
  all.focusBorder = c.active;
  all['editor.selectionBackground'] = c.selection;
  all['editor.selectionForeground'] = c.selectionFg;
  let inactive = 0.5;
  while (inactive < 1 && contrast(c.selectionFg, composite(alpha(c.selection, inactive), t.bg)) < 4.5) inactive = Math.round(inactive * 100 + 5) / 100;
  all['editor.inactiveSelectionBackground'] = alpha(c.selection, inactive);
  all.descriptionForeground = c.ink;
  all['editor.foreground'] = t.fg;
  all['editor.background'] = t.bg;
  all['editorCursor.foreground'] = c.ink;
  all['editor.lineHighlightBorder'] = c.active;
  all['editor.lineHighlightBackground'] = '#00000000';
  all['editorWhitespace.foreground'] = t.legible(t.faint, t.bg, 4.5);
  all['editorWordWrapIndicator.foreground'] = all['editorWhitespace.foreground'];
  all['chat.workingProgressStableIconForeground'] = c.active;
  all['chat.workingProgressInsidersIconForeground'] = c.active;
  all['widget.shadow'] = '#00000000';
  all['scrollbar.shadow'] = '#00000000';
  // rulers and guides reach 3.0 where they lie, the guides of the active block 4.5; translucent ones rise by opacity and keep their hue
  const lineOn = (k, ground, target) => {
    const { a } = parse(all[k]);
    let i = Math.round(a * 100);
    while (i < 100 && contrast(composite(alpha(all[k], i / 100), ground), ground) < target) i++;
    all[k] = i < 100 ? alpha(all[k], i / 100) : readsOn(alpha(all[k], 1), ground, target);
  };
  lineOn('editorRuler.foreground', t.bg, 3.0);
  for (let i = 1; i <= 6; i++) { lineOn(`editorIndentGuide.background${i}`, t.bg, 3.0); lineOn(`editorIndentGuide.activeBackground${i}`, t.bg, 4.5); }
  lineOn('tree.inactiveIndentGuidesStroke', t.elev, 3.0);
  lineOn('tree.indentGuidesStroke', t.elev, 4.5);
  // the split button separator: VS Code 1.142's contrast border would read under 1.4 on these filled buttons
  lineOn('button.separator', all['button.background'], 3.0);
}

function scmGraphColors(t) {
  const { elev, depth, y, legible } = t;
  const hueOf = (c) => hex2lch(c)[2];
  const dist = (a, b) => { const d = Math.abs(a - b); return d > 180 ? 360 - d : d; };
  const pool = [y.keyword, y.func, y.string, y.type, y.number, y.tag, ...depth];

  const pick = (target, taken) => {
    const ranked = pool
      .map((c) => ({ c, d: dist(hueOf(c), target) }))
      .sort((a, b) => a.d - b.d);
    for (const { c } of ranked) {
      const badge = legible(c, elev, 4.6);
      if (taken.every((u) => deltaE(badge, u) >= 12)) return badge;
    }
    const [L, C, h] = hex2lch(ranked[0].c);
    for (const dL of [14, -14, 26, -26]) {
      const cand = legible(lch2hex(Math.min(96, Math.max(6, L + dL)), C, h), elev, 4.6);
      if (taken.every((u) => deltaE(cand, u) >= 12)) return cand;
    }
    for (let turn = 40; turn <= 320; turn += 40) {
      const cand = legible(lch2hex(L, Math.max(C, 34), (h + turn) % 360), elev, 4.6);
      if (taken.every((u) => deltaE(cand, u) >= 14)) return cand;
    }
    return legible(ranked[0].c, elev, 4.6);
  };

  const local = pick(250, []);
  const remote = pick(300, [local]);
  const base = pick(40, [local, remote]);

  const lines = {};
  depth.slice(0, 5).forEach((c, i) => { lines[`scmGraph.foreground${i + 1}`] = legible(c, elev, 3.2); });

  return {
    ...lines,
    'scmGraph.historyItemRefColor': local,
    'scmGraph.historyItemRemoteRefColor': remote,
    'scmGraph.historyItemBaseRefColor': base,
    'scmGraph.historyItemHoverLabelForeground': elev,
  };
}

function remoteIndicator(t) {
  const { acc, st, y, ansi, onColor, hoverOf } = t;
  const risky = (c) => {
    const [, ch, h] = hex2lch(c);
    const green = ch > 18 && h > 95 && h < 175;
    const red = ch > 18 && (h < 35 || h > 345);
    return green || red || Math.min(deltaE(c, st.ok), deltaE(c, st.error), deltaE(c, st.warn)) < 14;
  };
  const candidates = [acc, st.info, y.tag, y.type, y.func, y.keyword, y.string, y.number];
  if (ansi) candidates.push(ansi.blue, ansi.cyan, ansi.magenta);
  let base = candidates.find((c) => !risky(c));
  if (!base) {
    for (const L of [48, 54, 42, 60, 36]) {
      const grey = lch2hex(L, 0, 0);
      if (contrast(onColor(grey), grey) >= 4.5) { base = grey; break; }
    }
    base = base || lch2hex(50, 0, 0);
  }
  return {
    'statusBarItem.remoteBackground': base,
    'statusBarItem.remoteForeground': onColor(base),
    'statusBarItem.remoteHoverBackground': hoverOf(base, 0.12),
    'statusBarItem.remoteHoverForeground': onColor(hoverOf(base, 0.12)),
  };
}
