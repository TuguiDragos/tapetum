import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FAMILIES } from './palettes.mjs';
import { contrast, deltaE } from './color.mjs';
import { STORIES, SOURCES } from './stories.mjs';
import { leftUnset } from './unset.mjs';
import { FORK_KEYS } from './forks.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..');
const RAW = 'https://raw.githubusercontent.com/TuguiDragos/tapetum/main/readme-assets';
const downloads = fs.readFileSync(path.join(HERE, 'readme-downloads.html'), 'utf8').trimEnd();
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const VARIANTS = ['dark', 'light', 'hcDark', 'hcLight'];
const THEME_COUNT = FAMILIES.reduce((n, f) => n + VARIANTS.filter((k) => f[k]).length, 0);
const HC = FAMILIES.filter((f) => f.hcDark || f.hcLight);
const ORDERED = [...FAMILIES].sort((a, b) => a.label.localeCompare(b.label));
const DARK_COUNT = FAMILIES.filter((f) => f.dark).length;
const HUE_ROLES = ['keyword', 'func', 'string', 'type', 'number', 'tag'];
let closest = 99;
for (const v of ['dark', 'light']) {
  for (let i = 0; i < FAMILIES.length; i += 1) {
    for (let j = i + 1; j < FAMILIES.length; j += 1) {
      const d = HUE_ROLES.reduce((sum, r) => sum + deltaE(FAMILIES[i][v][r], FAMILIES[j][v][r]), 0) / HUE_ROLES.length;
      if (d < closest) closest = d;
    }
  }
}
const FAMILY_GAP = Math.floor(closest);
const REGISTRY = JSON.parse(fs.readFileSync(path.join(HERE, 'vscode-color-keys-full.json'), 'utf8'));
// the VS Code build last checked on macOS, Linux and Windows with tools/fork-check.mjs; set by hand after that check
const VERIFIED = '1.151.0';
const KEY_COUNT = REGISTRY.confirmedReal.filter((k) => !REGISTRY.deprecated.includes(k)).length;
const UNSET_REGULAR = leftUnset('vs-dark').size;
const UNSET_HC = leftUnset('hc-black').size;
const LOWEST = Math.min(...FAMILIES.flatMap((f) => VARIANTS.filter((v) => f[v])
  .flatMap((v) => [...HUE_ROLES, 'comment'].map((r) => contrast(f[v][r], f[v].bg))))).toFixed(2);

const SCHEME = {
  grammar: 'grammar', provenance: 'provenance', borrow: 'borrow',
  effect: 'effect', signal: 'signal', tone: 'tone',
};

const COMPARED = [['grammar', 'selenium'], ['provenance', 'provenance'], ['borrow', 'borrow'], ['effect', 'effect'], ['signal', 'palimpsest'], ['tone', 'stratum']];
const compared = COMPARED.map(([scheme, id]) => {
  const label = FAMILIES.find((f) => f.id === id).label;
  return `**${scheme}** &nbsp;·&nbsp; *${label}*<br>\n<img src="${RAW}/tapetum-scheme-${scheme}.png" alt="5 lines of TypeScript in Tapetum ${label}, the ${scheme} scheme" width="553" />`;
}).join('\n\n');

const ROWS = [
  ['background', 'bg'], ['foreground', 'fg'], ['keyword', 'keyword'], ['function', 'func'],
  ['string', 'string'], ['type', 'type'], ['number', 'number'], ['tag', 'tag'], ['comment', 'comment'],
];

function family(fam) {
  const cols = VARIANTS.filter((v) => fam[v]);
  const head = `| | ${cols.map((v) => `\`Tapetum ${fam.label}${{ dark: '', light: ' Light', hcDark: ' High Contrast', hcLight: ' High Contrast Light' }[v]}\``).join(' | ')} |`;
  const sep = `| --- | ${cols.map(() => '---').join(' | ')} |`;
  // outside the grammar scheme the palette slots are not syntax roles, so the table names them as slots
  const slots = fam.scheme && fam.scheme !== 'grammar';
  const rows = ROWS.map(([label, key]) => `| ${slots && !['bg', 'fg'].includes(key) ? `${label} slot` : label} | ${cols.map((v) => `\`${fam[v][key]}\``).join(' | ')} |`).join('\n');
  const depth = fam.dark.depth
    ? `\n| nesting depth | ${cols.map((v) => (fam[v].depth || []).map((d) => `\`${d}\``).join(' ') || '-').join(' | ')} |`
    : '';
  const scheme = fam.scheme && fam.scheme !== 'grammar' ? ' &nbsp;<code>' + SCHEME[fam.scheme] + '</code> scheme' : '';
  const story = STORIES[fam.id].trim();
  const cut = story.search(/[.!?]\s+(?=[A-Z0-9`*_])/);
  const lead = cut < 0 ? story : story.slice(0, cut + 1);
  const more = cut < 0 ? '' : `${story.slice(cut + 1).trim()}\n\n`;
  return `### ${fam.label}

${lead}

<details>
<summary>${SOURCES[fam.id]}${scheme}</summary>

${more}${head}
${sep}
${rows}${depth}
${slots ? `\nThe ${SCHEME[fam.scheme]} scheme decides what each slot paints, so a slot's name is not the role it colours here.\n` : ''}
</details>`;
}

const counts = {};
for (const f of FAMILIES) counts[f.scheme || 'grammar'] = (counts[f.scheme || 'grammar'] || 0) + 1;
const named = (s) => FAMILIES.filter((f) => (f.scheme || 'grammar') === s).map((f) => f.label).join(', ');

// Every scope and semantic selector that carries italic, read from the generated themes, so the
// switch in the README stays complete when the rules change. The 6 schemes style a scope differently
// (italic here, bold there, plain elsewhere), so the TextMate side has 1 entry per scheme, scoped to
// that scheme's families, and the entry states what stays once italic is gone: nothing, bold or
// underline. The semantic side is 1 entry for all, because turning italic off where it is not on
// changes nothing.
const ITALIC = (() => {
  const schemeOf = (id) => (FAMILIES.find((x) => x.id === id) || {}).scheme || 'grammar';
  const schemes = [...new Set(FAMILIES.map((x) => x.scheme || 'grammar'))];
  const blocks = [];
  const semantic = new Set();
  let scopes = 0;
  for (const scheme of schemes) {
    const families = FAMILIES.filter((x) => (x.scheme || 'grammar') === scheme);
    const groups = new Map();
    for (const e of pkg.contributes.themes) {
      const id = e.path.replace('./themes/', '').replace(/-(dark|light|hcDark|hcLight)\.json$/, '');
      if (schemeOf(id) !== scheme) continue;
      const t = JSON.parse(fs.readFileSync(path.join(ROOT, e.path.slice(2)), 'utf8'));
      const last = new Map();
      for (const r of t.tokenColors) for (const scope of [].concat(r.scope)) last.set(scope.trim(), r.settings.fontStyle || '');
      for (const [scope, style] of last) {
        const parts = style.split(' ').filter(Boolean);
        if (!parts.includes('italic')) continue;
        const rest = parts.filter((x) => x !== 'italic').join(' ');
        if (!groups.has(rest)) groups.set(rest, new Set());
        groups.get(rest).add(scope);
      }
      for (const [selector, v] of Object.entries(t.semanticTokenColors || {})) {
        if (v && typeof v === 'object' && (v.italic === true || /italic/.test(v.fontStyle || ''))) semantic.add(selector);
      }
    }
    const seen = new Map();
    for (const [rest, set] of groups) for (const scope of set) {
      if (seen.has(scope) && seen.get(scope) !== rest) throw new Error(`${scope} keeps 2 styles inside the ${scheme} scheme`);
      seen.set(scope, rest);
    }
    scopes += seen.size;
    blocks.push({ key: families.map((x) => `[Tapetum ${x.label}*]`).join(''), groups });
  }
  const wrap = (items, indent) => {
    const lines = [];
    let line = '';
    for (const item of items) {
      const piece = JSON.stringify(item);
      if (line && (line + ', ' + piece).length > 78 - indent) { lines.push(line + ','); line = piece; }
      else line = line ? line + ', ' + piece : piece;
    }
    if (line) lines.push(line);
    return lines.map((l) => ' '.repeat(indent) + l).join('\n');
  };
  const entry = (block) => {
    const order = [...block.groups.keys()].sort((a, b) => a.length - b.length || a.localeCompare(b));
    const rules = order.map((rest) => `        {
          "scope": [
${wrap([...block.groups.get(rest)].sort(), 12)}
          ],
          "settings": { "fontStyle": ${JSON.stringify(rest)} }
        }`).join(',\n');
    return `    ${JSON.stringify(block.key)}: {
      "textMateRules": [
${rules}
      ]
    }`;
  };
  const sem = [...semantic].sort().map((x) => `        ${JSON.stringify(x)}: { "italic": false }`).join(',\n');
  const snippet = `{
  "editor.tokenColorCustomizations": {
${blocks.map(entry).join(',\n')}
  },
  "editor.semanticTokenColorCustomizations": {
    "[Tapetum*]": {
      "rules": {
${sem}
      }
    }
  }
}`;
  return { scopes, selectors: semantic.size, schemes: blocks.length, snippet };
})();

const md = `<h1 align="center">
  <img src="${RAW}/tapetum-fan-512.png" alt="" width="56" align="absmiddle" />
  &nbsp;${pkg.displayName}
</h1>

${downloads}

<p align="center">
  <b>${THEME_COUNT} dark and light themes for VS Code and Open VSX, drawn from things that actually make colour.</b>
</p>

---

Almost every animal that hunts at night carries a mirror behind its retina.
Light that would have passed straight through is thrown back for a second pass,
so almost none of it is wasted. It is why a cat sees where we see nothing, and
why its eyes flare when a torch finds them.

The mirror is called the *tapetum lucidum*, and every animal throws back its own
colour: green in cats, blue in horses, red in alligators, white in spiders. 1
structure, and no 2 of them look alike.

You also spend your nights looking at light. This is a collection of ways to
throw it back: ${FAMILIES.length} families, each in a dark and a light variant, plus ${HC.length === 1 ? 'a high contrast pair' : HC.length + ' high contrast pairs'} for ${HC.map((f) => f.label).join(' and ')}.

## Install

\`\`\`bash
code --install-extension tuguidragos.tapetum
\`\`\`

Or from [the VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=tuguidragos.tapetum),
or [Open VSX](https://open-vsx.org/extension/tuguidragos/tapetum), the gallery
VSCodium, Kiro, Trae, Antigravity and code-server install from, and Positron
through its mirror. Grok Build (formerly Cursor) and Devin (formerly Windsurf)
run galleries of their own.

Press \`Cmd K\` then \`Cmd T\`, or \`Ctrl K\` then \`Ctrl T\` on Windows and Linux, and
type a family name to filter. Every family is \`Tapetum <Family>\` for the dark
variant and \`Tapetum <Family> Light\` for the light one.

When the system asks for high contrast, VS Code switches to a high contrast theme
of its own. To keep Tapetum, set \`workbench.preferredHighContrastColorTheme\` to
\`Tapetum ${HC[0].label} High Contrast\` and \`workbench.preferredHighContrastLightColorTheme\`
to \`Tapetum ${HC[0].label} High Contrast Light\`.

## Families

Every theme in the collection, applied live while scrolling the picker.

<p align="center"><img src="${RAW}/tapetum-all-themes-dark.gif" alt="All Tapetum dark themes" width="900" /></p>

**The dark half.** ${DARK_COUNT} of them, each drawn from something in the physical
world that emits or bends light: emission lines, phosphor, anodised metal, deep
sea bioluminescence, the blue glow of a reactor pool. No 2 of them share a
palette: across the 6 roles that carry a hue, the closest pair still averages
${FAMILY_GAP} dE apart, so switching family is a real change and not a shade of one.

<p align="center"><img src="${RAW}/tapetum-all-themes-light.gif" alt="All Tapetum light themes" width="900" /></p>

**The light half.** Not inversions of the dark ones. A colour that reads clearly
on black is often unreadable on white, and the reverse holds just as firmly, so
every light palette was placed by hand and measured on its own ground. Same
families, same sources, different physics.

${ORDERED.map(family).join('\n\n')}

## ${Object.keys(counts).length} ways of colouring code

Almost every theme in existence answers a single question: what kind of symbol
is this. Keyword, string, number, type. Tapetum ships that one and
${Object.keys(counts).length - 1} others, and the answer is a property of the theme, so changing
theme changes the question.

**grammar** &nbsp;·&nbsp; *${counts.grammar} families*<br>
What kind of symbol it is. The classic, and what nearly every theme does.

**provenance** &nbsp;·&nbsp; *${named('provenance')}*<br>
Where the symbol came from. Gold and bold for what you wrote here, cyan and
italic for what the language handed you, violet for what cannot change.
Keywords are dimmed, because you already know \`function\` is a function.

**borrow** &nbsp;·&nbsp; *${named('borrow')}*<br>
Whether a value can change. Cold for frozen, warm for mutable, green and italic
for borrowed parameters, and a name lights up at the exact point you write to it.

**effect** &nbsp;·&nbsp; *${named('effect')}*<br>
Whether a line touches the outside world. \`await\`, \`async\`, \`throw\` and every
mutation burn. Pure computation stays cold.

**signal** &nbsp;·&nbsp; *${named('signal')}*<br>
Signal against boilerplate. Keywords, imports, punctuation and type annotations
are scraped back toward the background. Only the names you chose and the data
you care about stay lit.

**tone** &nbsp;·&nbsp; *${named('tone')}*<br>
Nothing at all. No hue in the code, only 6 tones plus weight and italic.

<br>

\`provenance\`, \`borrow\` and \`effect\` read your language server rather than the
grammar, so open a real file rather than a scratch buffer the first time you try
one.

<details>
<summary>What they read, and how Rust differs</summary>

3 of these read your language server rather than the grammar. \`provenance\`,
\`borrow\` and \`effect\` use the semantic tokens it emits, including the
\`declaration\`, \`defaultLibrary\`, \`readonly\`, \`static\`, \`modification\` and
\`async\` modifiers that most themes never touch. They fall back to grammar rules
when no server is running, so open a real file rather than a scratch buffer the
first time you try one.

Rust marks what can change rather than what cannot: rust-analyzer sends
\`mutable\` and never \`readonly\`, and gives \`const\` and \`static\` items types of
their own. So in \`provenance\`, \`borrow\` and \`effect\` a binding without \`mut\`
reads as a \`readonly\` one does in TypeScript, in \`borrow\` a \`&mut\` reads as a
borrowed parameter, in \`effect\` every \`unsafe\` operation burns, and in all 6
schemes a Rust constant keeps the constant colour.

</details>

The same 5 lines in one family of each scheme, cut from VS Code with its
TypeScript server running:

${compared}

In \`grammar\`, 6 roles carry their own hue: keywords, strings, functions, types,
numbers and tags. Parameters and properties take the foreground colour and are
told apart by italic instead, because a 7th saturated hue cannot be held away
from the other 6 without washing all of them out.

## Making one your own

Any colour can be overridden per theme, without forking anything:

\`\`\`jsonc
{
  "workbench.colorCustomizations": {
    "[Tapetum Quantum]": {
      "editor.background": "#080B14"
    }
  },
  "editor.tokenColorCustomizations": {
    "[Tapetum Quantum]": {
      "comments": "#7580AD"
    }
  }
}
\`\`\`

Italic carries meaning in 2 families, Borrow, where it marks a borrowed value,
and Effect, which has no hue to spare, and everywhere else it marks comments,
parameters, imports, decorators and a few more. To switch it off in all
${THEME_COUNT} themes at once, paste this into your settings.

<details>
<summary>Italic off in all ${THEME_COUNT} themes</summary>

VS Code matches a
theme scope that ends in \`*\` against every theme whose name starts that way, so
each of the ${ITALIC.schemes} schemes gets 1 entry for its own families, stating what
stays once italic is gone: nothing, bold or underline. The ${ITALIC.scopes} scopes and
${ITALIC.selectors} semantic selectors are read from the rules themselves, so the
list stays complete when the rules change:

\`\`\`jsonc
${ITALIC.snippet}
\`\`\`

</details>

## How they are checked

Every palette was placed by hand, and the measurements below catch what a person
misses, on all ${THEME_COUNT} themes:

- **Contrast.** Code clears 4.5 to 1 against its background, comments 4.0.
  Interface text clears 4.5 on the surfaces VS Code paints it on.
- **Separation.** No 2 coloured roles in a theme, and no 2 families, look alike.
- **Coverage.** Every theme sets the ${KEY_COUNT} colour keys VS Code ${REGISTRY.vscode} registers,
  the chat and agents surfaces included, except a few it reads as switches.
- **Editors.** Every theme is checked on VS Code for macOS, Linux and Windows,
  and on VSCodium, Grok Build (formerly Cursor), Devin, code-server, Positron,
  Kiro, Trae, Antigravity and Void.

<details>
<summary>How each check works</summary>

Colour is a judgement call, so every palette here was placed by hand, and the
interface colours follow from it by rules that measure them. An earlier
version let an optimiser choose them and it converged on something worse: 2 of
the families came out under 2 dE apart, and it had bleached the keywords to near
grey chasing its own objective.

What a machine is good for is catching what a person misses. On all
${THEME_COUNT} variants:

| | |
| --- | --- |
| **Contrast** | every syntax colour against its own background, and interface text against the surfaces VS Code's stylesheets pair it with. Syntax clears 4.5 to 1, and deprecated symbols, struck through, and comments 4.0, the lowest at ${LOWEST}; on the selection, also where a word, a snippet or a hovered symbol is marked on it, syntax and comments keep 3.0; interface text clears 4.5, descriptions 4.0, and text meant to recede, such as placeholders and inactive or disabled items, 3.0, and 4.5 in the high contrast themes; a link stands at least 12 dE from the text beside it |
| **Separation** | CIEDE2000 between every pair of coloured roles, and between every pair of families, so no 2 look like each other |
| **Coverage** | all ${KEY_COUNT} colour keys VS Code ${REGISTRY.vscode} registers and has not deprecated, including the chat, agents, sessions window, inline edit and modern tab surfaces most themes leave to the defaults, except the ones VS Code reads as switches, ${UNSET_REGULAR} in the regular themes and ${UNSET_HC} in the high contrast ones, which \`tools/unset.mjs\` lists with the reason |
| **Editors** | verified one by one on the current VSCodium, Grok Build (formerly Cursor), Devin (formerly Windsurf), code-server, Positron, Kiro, Trae and Antigravity, on the last Void build, and on the macOS, Linux and Windows builds of VS Code ${VERIFIED} |

None of that comes from a hand written list. \`tools/extract-keys.mjs\` reads the
colour registry out of every window bundle of the installed editor, including the
sessions window that 1.136 moved into a bundle of its own, and records which keys
are deprecated. \`tools/extract-pairs.mjs\` reads every stylesheet and collects
each foreground and background used in the same rule, weighing a \`color-mix()\`
by the share of each colour, so what gets checked is what the editor actually
paints together. \`tools/extract-derivations.mjs\` reads
the keys whose default is another key, which catches the class of bug where a
value quietly contradicts the surface beneath it. \`tools/paint-check.mjs\`
tokenizes every selector of every rule that has no parent part, and 10 lines of
real TypeScript, with \`vscode-textmate\`, the library VS Code itself uses to
colour code, so a rule that inherits a style from a rule above it, a scope that
lends its style to the tokens inside it, or a rule that loses its colour to a rule
below it, is caught before it ships.
\`tools/deep.mjs\` measures what the stylesheets set apart: the colours VS Code
paints on whatever surface a component sits on, read on every one of those
surfaces, text whose surface comes from another rule, text on the frosted glass
of VS Code Insiders over every surface of the theme and the text on it, over
its selections, diffs and search matches, and on a dialog over the dimmed
window, and the
tab strip, which with the line VS Code 1.140 draws around the active connected
tab is what sets that tab apart from the rest.
The files the extractors write are committed, checked in CI against every
theme, and checked again by a monthly workflow that downloads the current VS Code
build, extracts them anew and opens an issue when anything moved, so a new
surface is noticed by a machine rather than by a person.

The same measurements run against the other editors built on VS Code, and
against the other platforms. The current VSCodium, Grok Build, Devin, code-server,
Positron, Kiro, Trae and Antigravity builds, and the last build of Void, which was
discontinued in 2025, were each read the same way,
registry, stylesheets and derivations, and every theme checked on every one of
them; the keys their older cores do not know yet are ignored by them, and the ${FORK_KEYS.length}
keys of what those editors paint in colours of their own, listed with their reasons
in \`tools/forks.mjs\`, take the family's colour instead; \`tools/fork-check.mjs\`
repeats those measurements on any editor from 1 command, and confirms that its
core accepts the VS Code version the manifest asks for. The registry, pairs and
derivations extracted from the Linux and Windows builds of VS Code ${VERIFIED}
are identical to the macOS ones, byte for byte, so what holds on one holds on all
3.

\`\`\`bash
node tools/analyze.mjs    # all ${THEME_COUNT}, against the real pairs
node tools/audit.mjs      # structure, schemes, manifest, files and this README
node tools/paint-check.mjs   # every rule painted as written, with VS Code's own tokenizer
node tools/compare.mjs    # against every theme Microsoft ships
node tools/fork-check.mjs kiro <resources/app>   # the same checks, on another editor
node tools/live-check.mjs <editor> --vsix <file>   # every theme loaded in a running editor, value by value
\`\`\`

</details>

---

<p align="center">
  <a href="https://github.com/TuguiDragos/tapetum/blob/main/CHANGELOG.md">Changelog</a>
  &nbsp;·&nbsp;
  <a href="https://github.com/TuguiDragos/tapetum/issues">Issues</a>
</p>
`;

fs.writeFileSync(path.join(ROOT, 'README.md'), md);
console.log(`README written, ${md.split('\n').length} lines, ${FAMILIES.length} families`);
