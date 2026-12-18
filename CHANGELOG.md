# Changelog

## [1.1.7]

VS Code 1.149 to 1.151 add 11 colour keys, for the banner above the chat input
when the checks of a pull request fail, the side bars and connected tabs of the
modern interface, and the links of a hover. 1.149 counts the changed lines in
the changes list of the Agents window on a phone, so the colour of a modified
file there is gone. Tapetum no longer has a site of its own.

### Added

**The keys of 1.149 to 1.151.** The banner of failing checks takes the family's
warning colour for its border, its icon and its Fix Checks button, with the
label and the hover of the warning item in the status bar. Until now every
theme showed VS Code's own orange there, 15 dE from the family's warning colour
on the median, and in 6 themes the button sank into the banner under 3:1; in
the family colours the icon, the border and the button's edge clear 4.3 and
its label 5.4 in all 58, and the deep audit checks them. In high contrast the
border keeps the warning colour, as VS Code's own defaults do. The side bars
and the connected tabs of the modern interface take the colours VS Code already
falls back to in every theme, so nothing moves but the title of the chat
welcome view in a side bar, which takes the side bar's text colour. The link
colour of hovers stays unset: any value would also paint the hovered link and
take away the colour `textLink.activeForeground` gives it. The registry is
VS Code 1.151.0, identical on macOS, Linux and Windows, and every theme covers
all 1010 keys it registers and has not deprecated, apart from those
`tools/unset.mjs` leaves unset on purpose. The colour of a modified file in the
changes list of the Agents window on a phone stays set for VSCodium, Positron,
Devin and Kiro, which still paint it. Every theme was read again on the current
VSCodium, Grok Build (formerly Cursor), Devin, code-server, Positron, Kiro,
Trae and Antigravity and on the last Void build, with 0 real problems on each;
the 2 keys VS Code Insiders 1.152 adds wait for the release that ships them.

### Changed

**The workflows run on the current releases.** `actions/setup-node` 7.2.0,
`@vscode/test-electron` 4.0.0, ovsx 1.5.0 and vscode-textmate 9.4.1, the
version VS Code 1.151 declares, which tokenizes the TypeScript sample the same.
The package holds the same 65 files as before.

### Removed

**The site.** tapetum.tuguidragos.com is gone, and with it the `docs` folder,
the Homepage link on the Marketplace and on Open VSX, and the line in the
README that pointed to it.

## [1.1.6]

VS Code 1.145 to 1.148 add 10 colour keys, for confetti, the agent sessions
that wait for an answer, the activity bar the Agents window docks and the
outline around the code of a comment thread. 1.145 draws the Copilot Fusion
badge as a gradient outline around ordinary text, so its text colour is gone.

### Added

**The keys of 1.145 to 1.148.** The confetti takes the family's chart colours,
red to purple, the colours VS Code derives it from. A session that waits for
input is marked in the family's warning colour, which VS Code also writes as a
count in the title bar of the Agents window; there it clears 4.5 on the title
bar, hovered and on the orange of a session that needs input, which moves it
by at most 1.5 dE in 18 light themes, where VS Code's own default is a fixed
amber. The docked activity bar of the Agents window stays transparent, as
VS Code draws it, and the outline around the code of a comment thread takes
the colour of an unresolved comment, the colour it derives from. The registry
is VS Code 1.148.0, identical on macOS, Linux and Windows, and every theme
covers all 1000 keys it registers and has not deprecated. Every theme was read
again on the current VSCodium, Cursor, Devin, code-server, Positron, Kiro,
Trae and Antigravity, on the last Void build and on VS Code Insiders 1.149,
with 0 real problems on each.

### Changed

**The workflows run on the current releases.** Node 26, the LTS line since
October, `actions/setup-node` 7.1.0, vsce 4.1.1 and ovsx 1.4.0. The package
vsce 4.1.1 builds holds the same 65 files as before.

### Removed

**Keys no editor paints any more.** The text colour of the Copilot Fusion
badge, which only VS Code 1.144 had, and the 4 `modernActivityBar` keys
deprecated in 1.136, now that Positron 2026.11.1 paints its activity bar with
the `modernActivityBarItem` keys, as VS Code, Kiro and Devin do. The speaking
glow of Voice Mode stays set for VSCodium 1.143, Positron 2026.11.1 and Devin
3.15.14, which still paint it.

### Fixed

**The registry of other editors.** `tools/extract-keys.mjs` read
`new $me("pasteIntoEditor", …)` in Devin as a call to its colour function
`me`, and 4 calls to a method `this.U` in Trae as calls to its colour function
`U`, so 5 names that are not colours counted as keys of those editors. A name
now counts only when it stands on its own, and the registries of VS Code
1.144.0 and 1.148.0 come out the same, byte for byte.

## [1.1.5]

VS Code 1.142 and 1.143 add no colour keys. 1.144 adds 4, for a graphic of the
Agents window on the Welcome page and a Copilot Fusion badge in the model
picker, and draws the Voice Mode glow the same while the agent speaks as while
it listens.

### Fixed

**Rust in every scheme.** rust-analyzer sends `mutable` and never `readonly`,
and gives `const` and `static` items types of their own. Borrow painted every
`let` as mutable and every parameter as borrowed, Provenance and Effect painted
frozen and mutable bindings alike, and every scheme painted a Rust constant as a
plain variable. Now a binding without `mut` reads as frozen in Provenance,
Borrow and Effect, a `&mut` as borrowed in Borrow, an `unsafe` operation burns
in Effect, and a constant keeps its colour in every scheme.

### Added

**The schemes side by side.** The README and the site set the same 5 lines in
one family of each scheme, cut from VS Code with its TypeScript server running.
The preview on the site now paints what VS Code paints, semantic tokens
included, so Provenance, Borrow and Effect show what sets them apart.

**The keys of 1.144.** The orange of the Agents window graphic takes the
family's chart orange, beside the chart blue, purple and yellow the rest of the
graphic is drawn in. The Copilot Fusion badge, which VS Code paints near black
on a fixed cyan to violet gradient in every dark and light theme, takes the
theme's badge, and its text clears 4.5 on it in every theme; the high contrast
pair keeps VS Code's own form, the text inside the contrast border. The
registry is VS Code 1.144.0, and every theme covers all 991 keys it registers
and has not deprecated.

### Changed

**Voice Mode.** The border VS Code draws around a hovered voice in the Voice
Mode onboarding takes the chart blue, the colour 1.144 derives it from. The
speaking glow, which 1.144 no longer paints and draws with the listening glow
instead, now equals the listening glow, and stays set for VSCodium 1.143 and
Positron 2026.10.2, which still paint it.

**High contrast.** The separator of a split button reads 3.0 on the button.
VS Code 1.142 draws it in the contrast border, which reads under 1.4 on the
filled buttons of the high contrast pair.

## [1.1.4]

VS Code 1.141 draws a thin divider between editor tabs in the modern UI.

### Added

**The tab divider.** Every theme sets `tab.divider` to the colour of its tab
border, the colour VS Code falls back to, so the line looks as VS Code means
it to. The registry is VS Code 1.141.0, and every theme covers all 988 keys it
registers and has not deprecated.

## [1.1.3]

The themes are the same as in 1.1.2.

### Changed

**The README opens with the theme.** The row of badges for the website and
the social profiles is gone, on GitHub, the Marketplace and Open VSX.

**Publishing keeps no token.** The Marketplace receives each release through
Microsoft Entra ID, as Open VSX already does through trusted publishing.

## [1.1.2]

The themes are the same as in 1.1.1. The extension now points to its site and
to GitHub Sponsors.

### Added

**The site.** The Homepage link on the Marketplace and on Open VSX, and a line
in the README, lead to tapetum.tuguidragos.com, which previews all 58 themes
in the browser.

**A Sponsor button.** The Marketplace and the extension's page in VS Code show
one, leading to GitHub Sponsors.

## [1.1.1]

VS Code 1.140 gave the connected tab strip a key of its own and drew a line
around the active connected tab. This version sets the new keys and fixes what
a full check of all 58 themes in 1.140, and in the 10 editors Tapetum is
checked on, turned up.

### Fixed

**Code stays readable under everything VS Code lays over it.** The selection,
the highlights of a word, a snippet and a hovered symbol, the frame of a
stopped program, the symbol you jumped to, coverage, a failed test and the
bracket at the cursor each pulled code or comments under 3 to 1 somewhere.
Each leaves the code readable now, over the current line too. The merge editor
takes the diff editor's washes, so a change looks the same in both, and code
keeps its floor in notebook cells, the peek editor, sticky scroll and the
Output view.

**Text that fell short.** These read now:

- File names marked by git, errors or warnings, on tabs, hovered or classic,
  and on the rows of the side bar, with the letter VS Code writes beside them.
- A name found by typing in a tree, the workspace name in the command center,
  the labels of the chat pickers and the status bar text beside a hovered
  entry.
- Links in hovers, notifications, chat and dropdowns, and the names, numbers
  and types of the debug views.
- Find matches on the selection, and the active find match in the terminal,
  which xterm draws without its transparency.
- The signs and line numbers in the gutter of a diff, a failed test from a
  stale run, and the dots VS Code draws for spaces on a selection.

**Easier to tell apart.** Links take the family accent where the function
colour sat close to the text. Renamed files and submodules stand apart from
plain names, and the errors and warnings of a log file and the 2 sides of a
merge conflict take colours of their own.

**High contrast keeps its meanings.** Inactive borders no longer take the
focus colour, status boxes, diffs and merge conflicts take their status
colours, focus outlines, rulers and guides reach their contrast, and quiet
text such as panel titles, disabled items and placeholders reads at 4.5.

**A type alias no longer turns bold** in Stratum, Silverpoint, Palimpsest,
Borrow and Provenance; only its name does.

### Added

**The keys of 1.140.** The connected strip and the Agents detail pane take the
colours VS Code already derived for them, and the MCP compatibility warning
takes the family's warning colour instead of a fixed yellow.

**Frosted glass.** VS Code Insiders draws menus, hovers, dialogs,
notifications and the quick input as frosted glass. Their text keeps its floor
over every surface beneath and the text on it, at any strength the setting
allows, and over a selection, a diff or a search match at the default
strength. On a dialog over the dimmed window, links and descriptions can still
fall short in the light themes, as can text over a white page or a black
image.

**Markdown, C and Rust in every scheme.** Struck through Markdown, predefined
macros such as `__LINE__` and rust-analyzer's punctuation have rules in every
scheme.

**The editors' own colours.** In Devin and Antigravity the review of an AI
edit takes the family diff washes, and Void's inline review the strength of a
changed word. Devin's session states, Cursor's worktree border and watermark,
Positron's charts, Trae's secondary text and Kiro's agent accent take family
colours that read.

### Changed

**The registry is VS Code 1.140.0**, with 997 keys. 4 keys that no editor
paints any more are gone.

**Smaller changes.** `editorGroupHeader.border` is left unset outside high
contrast, as VS Code does. With `editor.guides.bracketPairs` on, each guide
takes the colour of the brackets it joins. The focused row of a list without
focus keeps a dotted outline. Quantum and Stratum lift their comments to the
APCA floor.

**Publishing and checks.** Open VSX receives each release by trusted
publishing, the workflow tools come from a lockfile, and CI rebuilds every
theme and expects no change. A new tool loads every theme in a running editor
and compares what it resolves with the theme files.

**A correction.** TRAE SOLO, which the notes for 1.0.9 counted among the
checked editors, is not supported: it loads no extension a user installs.

## [1.1.0]

VS Code 1.139 turned the modern UI on by default, with tabs that join the
active one to the editor and draw no line on it. In most dark themes the
active tab disappeared into the strip. This version gives the strip its own
place, sets the 3 keys 1.139 registered, and fixes what a live check of every
key in VS Code turned up. The logo got a polish.

### Changed

**The active tab stands out again.** A connected tab is the editor surface
itself, so only the strip around it outlines it, and in the dark themes that
strip sat almost on the editor. It now lies on the text side of the editor, at
least as far from it as in Dark 2026 and Light 2026, which moves it in 33
themes. Inactive tab names stay legible on it, and a hovered classic tab rises
above it the way VS Code's own connected tabs do.

**Modern tabs take the toolbar washes.** In the pill style, which the Agents
window always uses, the active pill took the editor's own colour and vanished.
Modern tabs now take the text at 10% when active and at 6% on hover, which
read on the editor and on menus alike, so their hover no longer disappears on
menus either.

**Small moves around the strip.** A few descriptions, filter highlights and
find matches moved slightly to stay legible over the new strip, and the focus
ring of Riso got a little stronger.

**VS Code 1.99 or later.** The manifest asks for 1.99 instead of 1.70, the
oldest core among the 10 editors Tapetum is checked on, so all of them still
install it. The 2 indent guide keys kept for cores before 1.81 are gone. The 6
other kept keys stay for the editors that still read them.

**The registry is VS Code 1.139.1.** 994 keys, 984 of them live, the same from
the macOS, Linux and Windows builds.

**Cleaner tools.** 3 unused helpers and 2 unused imports are gone, with the
themes byte for byte the same.

### Fixed

**What a transparent colour switched on.** The regular themes set
`contrastBorder` and `contrastActiveBorder` to transparent. VS Code reads any
value there as a high contrast theme and swaps in its own outlines,
transparent here. So the find widget, the segmented controls and some chat and
agent views lost their border, shrunk tab names lost their fade, keyboard
focus in the activity bar showed no line, and the selected row of an unfocused
list lost the dotted outline Tapetum defines for it.

**The modern activity bar.** A transparent `activityBar.activeBackground` hid
its active item. It shows now in the 10% wash of an active modern tab, and its
hover takes their 6%, lighter than before in most themes, so the active item
stays the stronger of the 2.

**Left unset on purpose.** The regular themes no longer set the 2 contrast
keys, and no theme sets `activityBar.activeBackground`, as Microsoft's own
themes leave them. `tools/unset.mjs` says why, and the high contrast themes
keep their contrast colours. Badges shrink by 2 pixels, to the size VS Code
draws.

**Text that fell short.** All of these clear their floor now:

- `errorForeground` on raised surfaces in the 2 Passepartout themes, and
  `textLink.activeForeground` in Palimpsest Light.
- The white VS Code writes on the pre-release badge. It took each family's
  pale tag colour and now darkens until white reads at 4.5, in 29 themes.
- Links in the Settings editor, which shows descriptions at 90%, in 9 light
  themes.
- The match highlight on the focused row of the command palette, which took
  the raw string colour, in 8 light themes.
- The text of a match in the search view, on the find highlight, in 4 dark
  themes. The highlight eases from 24% to as little as 20% and stays clearly
  visible.
- The colour of a renamed or submodule file name in the side bar, in 3 themes.
- The focus outline of a selected and focused row, in 5 light themes.

**Colours placed by hand.** The warning or error colour of 4 hand placed
palettes, Passepartout in both variants, Stratum Light and Palimpsest Light,
read under 4.5 on the side bar, where a file name with a conflict, a deletion
or an error takes it. It moved in lightness just enough to reach 4.5, its hue
kept, and everything that uses it follows.

**Line numbers.** They kept 3.0 on the editor but fell under it on sticky
scroll and in the peek view in 18 themes. They reach it there too, moving by
1.2 dE at most.

**Hovers that did not show.** A hover that moves a colour toward white leaves
an almost white button almost unchanged, so buttons in 6 themes and the
warning and remote items of the status bar in 6 barely changed on hover. Where
the usual step moves a colour by less than 2 dE, it now goes the other way.

### Added

**The 3 keys of 1.139.** The arrow at the end of a wrapped line takes the
whitespace colour, as VS Code derives it. The VS Code logo in the working
indicator of chat takes the family's info colour on Stable and its success
colour on Insiders.

**Checks.** `tools/deep.mjs` measures colours on the surfaces they actually
sit on: the tab strip with its texts, surfaces composed from 2 rules,
decorated file names, line numbers, and the hovers, active items and focus
outlines fixed here. `tools/audit.mjs` keeps the unset keys out.
`tools/fork-check.mjs` confirms that each editor's core accepts the manifest
and shows which kept keys it still reads.

**Workflows.** The download badges refresh every third Monday and the registry
check runs once a month. Packaging moved to vsce 4 and the paint check pins
the tokenizer VS Code 1.139 bundles, both with the same result. Only the job
that commits the badges can write to the repository.

## [1.0.9]

VS Code 1.138 registered 8 keys and stopped using 2 that every theme set.
Nothing looks different: every new key defaults to a key Tapetum already
set, and the 2 retired ones stay for editors on older cores.

### Added

**The 8 keys of 1.138.** The frame 1.138 draws around a chat editor behind
its experimental session state indicator, solid while a request runs, dotted
while a result waits to be seen, dashed when the session waits for input,
takes the family's warning, ok and error colours, kept above 3:1 on the
editor, the side bar and the chrome, and the active border in high contrast.
In the modern UI the panel card takes the stroke of the other cards, the sash
grip the faint text colour and the shell behind the cards the title bar's
colour; the status bar keeps its colour when the window loses focus, as the
title bar does.

### Changed

**The registry is VS Code 1.138.0.** 991 keys, 981 of them live and all
covered. `chat.inputWorkingBorderColor2` and `3` are deprecated, the animated
chat input border is drawn from colour 1 alone now; both stay one release for
editors whose cores still cycle through all 3. The pairs are the same 95, the
derivations grew by the 3 modern UI keys, and Linux and Windows extract the
same files as macOS, byte for byte. Every theme was read again on the current
VSCodium, Cursor, Windsurf, code-server, Positron, Kiro, Trae, Antigravity
and Void, and on TRAE SOLO, the second product Trae ships, with 0 real
problems on each. `tools/fork-check.mjs` finds the app inside the Windows
archive and reads the TextMate coverage of another editor as that editor's
own.

## [1.0.8]

VS Code 1.137 registered 1 key and started painting surfaces through
`color-mix()`, which the pairs extractor read as full strength colours.

### Fixed

**A blended surface was measured as its strongest ingredient.** 1.137 paints
the checked row of the chat model picker with `color-mix(in srgb,
button.background 18%, menu.background)` and the welcome cards of the agent
customisation editor with the foreground at 8% over the agents panel.
`tools/extract-pairs.mjs` took every key inside a `color-mix()` as a surface in
its own right, so the weekly check against 1.137 would have reported the
foreground failing on `button.background` in all 58 themes, at 1.00 in
Dichroic, while the text sits on a surface that measures 6.12 at its weakest,
in Provenance, and the welcome card 7.40, in Passepartout. The extractor now
records what a `color-mix()` does: a key mixed with transparent is that key at
a share of its strength, and 2 keys mixed are the dominant one as the surface
with the other riding on it at its share. `analyze` and `compare` compose that
surface before measuring. 95 pairs come out of the 1.137 stylesheets, 4 of
them blends and 2 at a share of their strength.

**The heading marks in markdown had the colour of the title.** The `#`
characters in front of a markdown heading carry the scope
`punctuation.definition.heading.markdown`, which every scheme folded into the
heading rule, so the marks were as bright and as bold as the words. They take
the tone of lists and tables now, in all 6 schemes, bold kept, so a heading
reads as its words with the marks stepping back. In the same place, text that
is bold and italic at once was rendered italic only, because the deeper scope
wins and font styles do not merge; a rule for `markup.bold markup.italic`, and
its mirror, renders both.

**C# painted its primitive types as keywords.** The scope `keyword.type` sat
in 2 rules, the primitive types and, further down, the GraphQL declarations,
and for the same selector the later rule wins the colour. The C# grammar
gives `keyword.type.<name>.cs` to its 18 builtin types, `int`, `string`,
`bool` and the rest, so they took the keyword colour in the 56 themes that
carry a GraphQL rule; the italic of the primitive types rule they kept,
because a rule that names no style inherits the style of the rules above it
in VS Code's trie. That rule now names `keyword.type.graphql`, the scope the
GraphQL extension emits, and says upright explicitly. The same inheritance
had put Go's `type` keyword in italic in 56 themes, and in Provenance in the
colour of a type; it has a rule of its own now, upright, in the keyword
colour. In Stratum and Silverpoint, where constants are bold, documentation
strings had inherited the bold; they say upright too. Every rule of every
scheme was then tokenized with `vscode-textmate`, the library VS Code itself
uses, and is painted as it says, apart from the inheritances the schemes ask
for on purpose: what the language hands you in italic, constants in bold in
the tone families, tags in bold in Provenance. Over the 7186 scopes the
shipped grammars emit, exactly 3 things change: the C# types, Go's `type`,
and those documentation strings. In the same pass the scheme kit stopped
listing `entity.name.label`, `keyword.operator.new` and `markup.raw` in 2
rules each; the later rule was winning anyway, so nothing painted changes.

**5 small things sat just under their floors.** An audit of the interface
elements VS Code does not paint in the same rule as their surface, measured
on the 58 themes and on the 9 themes VS Code ships, found values under the
floors the package uses everywhere else: line numbers under 3.0 in 10 themes
(2.69 in Coherence High Contrast), the terminal cursor under 4.5 in 4 light
themes (3.70 in Passepartout Light), the highlighted match in a selected list
row and in the selected suggestion under 4.5 in 8 light themes (3.91 in
Palimpsest Light), the editor text over a find match at 4.42 in Silverpoint,
and links on widgets at 4.43 in Cherenkov Light. Each derivation now passes
through the same `legible` step the rest of the theme uses, which leaves a
colour alone once it clears the floor: line numbers clear 3.0 on the editor,
4.5 in the high contrast pair; the terminal cursor clears 4.5 on the terminal;
the highlight clears 4.5 on the selected row, on widgets and on the editor;
the find match wash steps down from 38% in 2% steps until the text over it
clears 4.5, 36% in Silverpoint; links clear 4.5 on the editor and on widgets.
22 themes change 1 to 4 values each; the other 36 keep every value they had.

**The button held at 90%.** Cursor paints its focus outline button with the
button colour at 90% of its strength under the ordinary button text, and in
Cherenkov Light and Persistence Light that text measured 4.32 and 4.34 over
the editor, on a button that clears 5.2 at full strength. The fill behind
every button and badge now steps away from its text until the text clears
4.5 on the 90% button over every chrome surface; those 2 themes darken it by
1 step, to 5.48 and 5.55 at full strength, and the other 56 keep theirs.

**The disabled plugin badge is measured, and accepted.** The plugin list of the
sessions window paints a disabled status badge with `badge.background` at 50%
under the ordinary badge text. Measured as it is painted, that badge reads only
when the text is white on a dark badge over a dark surface, the 1 combination a
light theme cannot have: VS Code's own 2026 light theme measures 2.20, Light
Modern passes only because its badge is grey, and 57 of the 58 Tapetum themes
measure between 2.16 and 4.43 over their surfaces, Safelight alone clearing
4.5. It joins the documented exceptions with those numbers, restricted to the
half strength variant of the pair, because the alternative is a grey badge
across the whole interface.

### Added

**`chat.statusBackground`.** The 1 key VS Code 1.137 registered, the surface of
the agent merge card in chat. The 56 dark and light themes set it to their
foreground at 8%, which is how VS Code derives it, and the 2 high contrast
variants set it to their editor background, black and white, the values VS
Code uses there. Each theme now carries 1016 keys.

**Italic can be switched off in 1 setting.** Italic carries meaning in Borrow
and Effect and marks comments, parameters, imports and decorators everywhere
else, and the only way out of it was to know the scopes. The README now ends
with a settings block that turns it off in all 58 themes at once: VS Code
matches a theme scope ending in `*` against every theme whose name starts that
way, and since the 6 schemes style a scope differently, italic in one, bold in
another, the block has 1 entry per scheme, limited to its own families, that
states what stays once italic is gone. `tools/build-readme.mjs` reads the 322
scopes and 24 semantic selectors from the generated themes themselves and
refuses to write the README if a scope keeps 2 styles inside one scheme, so
the block cannot fall behind the rules.

**A 6th check: every rule painted as it says.** `tools/paint-check.mjs`
tokenizes each plain selector of each rule of each theme with
`vscode-textmate`, the library VS Code itself uses to colour code, and
compares the colour and the style that come out with the rule's own. In
VS Code's theme trie a selector inherits the style of the rules on the
selectors above it, and a later rule with the same selector takes the colour,
which is how the C# types, Go's `type` and the documentation strings of the
tone families went wrong without any check noticing. The 6 inheritances the
schemes ask for on purpose, italic on what the language hands you, bold on
constants in the tone families and 4 more, are listed in the tool with their
reasons, and anything else fails the check. CI installs the 2 pinned modules
and runs it after the other 5; up to 322 selectors per theme, 1748 documented
paintings across the package, 0 problems.

**The publishing tokens are checked every month.** The Marketplace token
lives at most 1 year, and until now the publish workflow would have found
that out on release day, at the step that needs it. On the 1st of every month
a workflow asks both registries whether the 2 tokens can still publish as
tuguidragos; when one cannot, it opens an issue that names it, says where a
new one comes from and where it goes, and the run stays red until the token
works again.

**`tools/fork-check.mjs`.** The script that read the 9 other editors for
1.0.7 lived outside the repository. It is a tool now: given a name and the
editor's resources/app folder, it copies the repository to a temporary folder,
extracts that editor's registry, stylesheets and derivations into the copy,
runs analyze, audit and deep there, and prints what the editor knows that the
committed registry does not, what it does not know yet, and every problem the
3 checks report, sorted into the findings an older or extended core is
expected to produce and the ones that are real. The repository itself is not
touched, and the exit code follows the real ones.

### Changed

**The deep audit has a floor for TextMate rules.** It measured the weakest
rule of every theme and printed it without judging it; it now fails under
4.5, and 4.0 for comments, quotes and strikethrough, the floors `analyze`
applies. `tools/palette-extract.mjs` and `tools/gif-slim.mjs` print a usage
line instead of doing nothing or throwing when run without arguments, and
`tools/fork-check.mjs` copies `readme-assets` into its temporary folder
instead of linking the real one, so nothing run inside the copy can write
into the repository.

**The registry is VS Code 1.137.0.** 983 keys, 975 of them live and all
covered. No key was removed and the 8 deprecated ones are the same, so the 4
`modernActivityBar` keys and the 2 `editorIndentGuide` keys stay for editors on
older cores. The registry, pairs and derivations extracted from the Linux and
Windows builds of 1.137 are identical to the macOS ones, byte for byte, and the
README now claims exactly that rather than the stylesheets: on Windows the
stylesheets differ in 1 path, the one written into the source map comment. Every
theme was then read again on the current builds of the 9 other editors,
VSCodium 1.135, Cursor 3.19 on core 1.128, Windsurf 3.9, which calls itself
Devin now, on core 1.126, code-server 4.136 on core 1.136, Positron 2026.09
on core 1.130, Kiro 1.0.437 on core 1.109, Trae 3.5 on core 1.107,
Antigravity 2.5 on core 1.107 and Void 1.4 on core 1.99, with 0 real
problems on each once the button held at 90%.

## [1.0.7]

VS Code 1.136 moved a whole window into a bundle of its own, deprecated 4
keys and added 9, and an audit of every family found that the one thing the
tooling had never measured was whether a colour meant what it said.

### Fixed

**Status colours were chosen by hue alone.** The derivation picked error,
warning, added and info from the 6 syntax colours by nearest hue, without
asking whether the winner had any chroma or sat anywhere near the hue it was
meant to stand for. Cherenkov, which has no warm colour in its code, got cyan
warnings and pink errors. Provenance got violet errors and a grey info. Borrow
Light got a near black info, Effect a grey added, Incandescence a yellow added
that read as modified. The derivation now skips colours with a chroma under 15
and, when the nearest syntax colour still sits more than 45 degrees from the
target hue, takes the family's own terminal colour for that slot, which every
palette places by hand and which is red, yellow, green and blue by definition.
Squiggles, gutter marks, git decorations, diff washes, the Problems icons and
the test icons in those 5 families follow. Families with a status placed by
hand, Safelight, Dichroic, Stratum, Silverpoint, Palimpsest, Passepartout and
Selenium, do not move.

**The focus ring was under 3 to 1 in 26 of the 28 light themes.** The accent at
60% never reached the WCAG 1.4.11 floor for non text contrast on light
surfaces, and Effect and Cochineal missed it on dark. The ring now takes the
lowest opacity, from 60% up, that clears 3 to 1 on the editor, the side bar and
the chrome, and the accent is darkened or lightened first if it cannot get
there opaque. 28 themes moved; the other 30 did not change a byte.
`list.focusOutline` follows the same ring.

**The current line was invisible.** Lightened by 3.5% on dark and darkened by
2% on light, the line highlight sat 1 dE from the editor in every light theme
and under 2 dE in 7 dark ones, below what an eye picks up. It now stops at
the first step that reaches 3 dE, and the inactive group's line at 2 dE, in
every theme but the high contrast pair, which signals with a border.

**Hover on tabs did not show in 24 themes**, because the elevated surface sits
under 3 dE from the chrome in most light families and in Coherence. The hover
surface now steps away from the chrome until it reaches 3 dE, on classic tabs,
modern tabs and the modern activity bar alike. Sticky scroll hover in
Passepartout and terminal sticky scroll hover in Silverpoint Light and Selenium
Light had the same problem and take the same cure.

**Colours from outside the family.** When 2 syntax colours were too close,
the depth ramp rotated hue in 60 degree steps, and the source control graph,
the git decorations and the remote indicator rotated their own, which put cyan
bracket guides and blue branch pills into Safelight, a darkroom with 1 amber,
and a cyan pill into Cochineal. The ramp now takes the family's 6 terminal
colours, placed by hand and already checked for separation and legibility on
that very surface, and the pickers try every colour the family owns before
they rotate anything. 9 themes changed their ramp, 9 their remote
indicator and 12 a git decoration, and the deep audit now fails on any
opaque colour more than 30 degrees from every hue in the palette.

**Comment glyphs sat on their own range colour.** 1.136 draws the agent
feedback glyph in `editorGutter.commentGlyphForeground` on top of
`editorGutter.commentRangeForeground`, and the 2 were a dim grey on a faint
one. The range is the inactive list selection over the editor now, as VS Code
derives it, and the glyph is the foreground.

**18 keys did nothing.** `shadow.sm` to `shadow.xl` are static tokens in the
stylesheet, `chat.list.background` is only ever read with a fallback, and
`button.hoverForeground`, `inlineChat.regionHighlight`,
`interactive.result.editor.background.color`, `interactive.session.foreground`,
the 7 `gauge` keys, `quickInput.border` and `quickInputList.hoverBackground`
are registered nowhere in 1.136. 9 of them are set by the 2026 themes
Microsoft ships, which is how they got past the audit: it validated keys
against every string in the build rather than against the registrations.
Removed, and the audit checks against the registrations now.

**Deprecated keys.** `quickInput.list.focusBackground` and
`editorActiveLineNumber.foreground` are gone; their replacements exist in every
version the manifest accepts. `editorIndentGuide.background` and
`editorIndentGuide.activeBackground` stay while the manifest accepts 1.70, and
the 4 `modernActivityBar` keys deprecated in 1.136 stay 1 release
alongside their `modernActivityBarItem` replacements, so an editor that has not
reached 1.136 loses nothing. `tools/deprecated.mjs` lists the 6 with their
reasons, and the audit fails on any other deprecated key and on any of the 6
drifting from its replacement.

**The extractors read 1 bundle and 1 stylesheet.** 1.136 has 2 of each,
and the sessions window registers 4 keys the workbench never sees. All
3 extractors now read every bundle and stylesheet under `out`, take
registrations only from the function with the registration signature, read the
ANSI map, record deprecations, and ignore a `var()` fallback when pairing a
text colour with a background. `extract-derivations.mjs` bound minified names
with a pattern that let `$Oo=` be read as `Oo=`, so every key whose default was
`foreground` came out derived from `editorGroup.dropIntoPromptForeground`.
Identifiers are matched at their real boundary now and the map went from 74
entries to 311, all of them checked against the binary. The bigger map
surfaced 30 places where a value contradicted the surface VS Code derives it
from: 15 were aligned, the drop backgrounds, the radio and action bar washes,
the notebook sliders that 1.0.5 had left opaque, the header without tabs, the
selected tab, the keybinding table header, the welcome progress track, the
agent status indicator, the word highlight text wash and the gutter, and 11
are declared with their reason in `analyze.mjs`.

**Smaller things.** `bench.mjs` crashed on the high contrast variants and
carried a key count and a version number written by hand. `compare.mjs`
measured coverage against a 729 key list from 1.134. `deep.mjs` assumed
`editor.selectionForeground` applies to every theme, while VS Code applies it
only in high contrast. `vscode-strings.json` and `vscode-color-keys.json` were
read by nothing and are gone. The 1.0.0 entry below named a `build-strips.mjs`
that never shipped.

### Added

**The 9 keys of 1.136.** `modernActivityBar.border` and the 4
`modernActivityBarItem` keys of the modern activity bar,
`agentsMobileDiff.addedForeground`, `agentsMobileDiff.modifiedForeground` and
`agentsMobileDiff.deletedForeground`, which take the family's status colours
instead of the Microsoft green, amber and red they default to, and
`editorOverviewRuler.agentFeedbackForeground`. Every theme carries 1015 keys:
the 974 that 1.136 registers and has not deprecated, the 6 kept above, and
35 that exist only in editors built on VS Code, listed further down.

**The Agents window has the family's own tint.** Its background gradient reads
`agentsGradient.tintColor` and mixes it at 9% on dark and 12% on light.
Tapetum handed it the accent at 28% opacity, so after the mix it was 2.5% and
invisible. It is the accent now, opaque, and each family gets its own.

**Output and search.** 4 rules for `token.info-token`, `token.warn-token`,
`token.error-token` and `token.debug-token`, which colour the log levels in the
Output panel and which VS Code otherwise fills in with its own blue, orange and
red, in every scheme, on the family's status colours. `meta.separator` and the
context line prefix of the search editor take the operator colour, and
`constant`, `support` and `entity` are covered as bare fallbacks, as the themes
Microsoft ships do.

**6 checks in the deep audit** that did not exist before: status hue and
chroma for every derived status, ANSI hue for every terminal colour, focus ring
contrast on 6 surfaces, presence of every highlight on its ground, foreign
hues, and the comment glyphs on their range. Together with the hover and line
thresholds, none of the above can creep back.

**A weekly workflow** downloads the current VS Code build with
`@vscode/test-electron`, re-extracts the registry, the pairs and the
derivations, runs `analyze` and `audit` against every theme and opens an issue
when anything moved. The 1.136 gap was found by a person; the next one will be
found by a machine.

**Checked on the editors that install from Open VSX, and on Linux and Windows.**
The current builds of VSCodium 1.126, Cursor 3.18 (a 1.128 core), Windsurf 3.8
(a 1.126 core), code-server 4.135 (the 1.135 web build), Positron 2026.08 (a
1.124 core), Kiro 1.0.437 (a 1.109 core), Trae 2.3 (a 1.107 core), Antigravity
IDE 2.5 (a 1.107 core) and Void 1.99 were downloaded from their own release
channels, their colour registries, stylesheets and derivations read with the
same extractors, and every theme measured against each one of them. The Linux
and Windows builds of VS Code 1.136 were read the same way: their registries,
render pairs and derivations are byte for byte the ones read from the macOS
build, and every check passes on them, so a theme verified on one platform is
verified on all 3.

4 things came out of it, and one of them was a VS Code bug wearing another
editor's clothes. Antigravity's onboarding page draws
`editor.selectionForeground` over `editor.inactiveSelectionBackground`, which
measured 1.3 to 1 in the 2 high contrast themes. VS Code itself paints the
selection text colour on inactive selections in high contrast, and the inactive
wash was the family accent at 16%, so black text sat on near black there too.
The inactive selection of the 2 high contrast themes is the selection colour
now, at the lowest opacity from 50% that keeps its text at 4.5 to 1. Positron's
console history paints `list.focusHighlightForeground` over
`list.filterMatchBackground`, and 30 themes sat between 3.4 and 4.3; the
highlight is now made legible over the wash on the editor, the chrome and the
elevated surface, which moved it in 32 themes. Cursor draws
`descriptionForeground` over `editor.inactiveSelectionBackground` and
`editor.findMatchForeground` over surfaces other than the editor, which put 6
dark families under 4 to 1 and 2 under 4.5; the dimmed text is now made
legible over the selection wash as well, and the find match text over the
hardest surface it can land on, so the fix holds in VS Code too. In the 2
high contrast themes that description text is the full text colour now, which
is how VS Code's own high contrast themes derive it, so it holds over the new
inactive selection as well. The deep audit checks all 4 pairs from now on.

Then the keys. Windsurf paints the text its assistant deletes inline on a red
wash of its own, Void paints its diff lines on a fixed green and red, Kiro puts
its inline diff hotkeys on an orange badge with black text, and Positron
defaults 30 colours of its own panes, the data grid cursor and selection,
the runtime state icons, the walkthrough badge, the welcome page link, the
inputs, checkboxes, separators and tooltips of its dialogs and action bars, to
fixed blues and greys, whatever the theme. All 35 take the family's own colour
now, each one copied from the Tapetum key it mirrors, and `tools/forks.mjs`
lists them by editor with their reasons so the audit knows they are not dead
keys and fails if one goes missing. What was left alone was left alone on
purpose: Trae's 165 `icube` design tokens belong to its own AI panels and are
set by its own colour themes; Antigravity's stark buttons and diff fallbacks,
Kiro's gradients, alert buttons and autonomy toggle, Void's neutral sweep washes
and Positron's other 127 keys either derive from colours Tapetum already sets,
default to transparent, or are chart marks whose meaning cannot be read off
their names. The keys an older core does not know yet are ignored by it, and so
are the keys of one editor on another.

The extractors assumed a minified bundle. Positron ships its workbench with
`registerColor(` and `localize(N, null)` spelled out, and the extractors read
nothing from it; they accept any function name and any spacing now, as does the
semantic legend reader, and the 1.136 registry, pairs, derivations and legend
came out byte for byte the same. The key extractor had also assumed the
minified name of the localize function was `d`, as it is in VS Code, so it had
read nothing out of Cursor or Windsurf either. The deprecated keys kept above
matter today: code-server ships the 1.135 core, which still reads the 4 activity
bar keys, and every other editor on the list still reads the indent guide pair.
Antigravity 2.11 on its own is a launcher; the editor it installs comes from
Google's update endpoint, which is where the 1.107 build was read.

### Changed

**The tools speak English, all of them.** Every message, table header, error
and documented reason in `tools/` was Romanian. They are English now, so what
the tools print reads in the same language as the README, the changelog and the
code around it.
The check in `audit.mjs` that reads the coverage line out of
`grammar-coverage.mjs` was moved together with the line it parses.

**The README** says 974 colour keys, that the registry is a committed snapshot
refreshed by the workflow rather than something derived on every run, that
Cherenkov keeps a warm red and yellow in its terminal and its marks, and that
Coherence's terminal magenta slot carries the krypton violet.

**The workflows.** A CI workflow runs the 5 checks, analyze, audit, deep,
snapshot and apca, on every push and pull request, so a regression is caught
before a tag rather than on release day; none of them needs a VS Code on the
runner, and the 2 that read one say so and skip. All 4 workflows pin their
actions to a commit SHA with the version written beside it, a Dependabot
configuration keeps those pins current every week, every job has a timeout,
and the registry workflow pins `@vscode/test-electron` to its major, as vsce
and ovsx already were.

## [1.0.6]

Half the families were putting the cursor colour into a button, which sounds
harmless until a rectangle of it is sitting in the corner of your eye all day.

### Changed

**Buttons and badges take a quieter version of the accent.** The accent comes
from the same place the syntax does, so how saturated it is depends entirely on
what the family was drawn from: 6 in Silverpoint, 94 in Cherenkov. In a cursor
or a focus ring that spread is the whole point of the collection. In a filled
rectangle it decides whether the extensions view looks like part of the theme,
the way it does in Selenium at 26, or like something needs answering, the way
it did in Effect at 74.

Filled surfaces now take the accent with its saturation capped at 45 and
nothing else altered, same hue, same lightness, so a family still looks like
itself and only stops raising its voice. 33 of the 58 were over the line and
came down. The other 25, Selenium and Silverpoint and Coherence among them, did
not move a byte.

## [1.0.5]

A person looked at a small diff and asked what that grey pillar was.

### Changed

**The sliders went from solid to glass.** 1.0.2 made every slider opaque,
because the one over the minimap was letting 90% of it show through. That
overcorrection sent its bill in the diff editor, where the scrollbar is 30
pixels wide and always visible: over an 8 line file the slider filled the
whole track, a solid grey pillar over nothing. The sliders are translucent
now and firm up under the hand. The scrollbar rests at 40% and reaches 75%
when dragged, and the minimap window rests at 35%, so the code stays
visible beneath it. The overview ruler keeps its opaque ground, which
is what stops long lines from showing through at the right edge, so nothing
the 1.0.2 fix solved comes back.

## [1.0.4]

VS Code 1.135 moved underneath the themes, and the tooling noticed before any
person did.

### Fixed

**The key extractor trusted a 2 letter name.** The minifier renamed the
colour register function to oe, and a second bundle happened to give the same
2 letters to a function of its own, one that takes API parameter names as
strings. 16 of them walked straight into the registry: uriOrString,
NotebookData, title, value. The scan now reads registrations only from the
bundle where the function was actually found, which is where every colour has
always lived. Verified against 1.135: zero junk in, zero real keys lost.

**The generator undid the alphabetical manifest.** build-all rewrites the
manifest on every run and wrote the families in the order they were born,
quietly reverting the order given by hand 1 release earlier. It sorts now,
so the order cannot drift again.

### Added

**The modern activity bar has its ground.** 1.135 registers 2 new keys, a
background and an inactive background for the modern activity bar. Its other
4 keys were already covered, so only the ground was missing. Both sit on the
chrome surface, the same one the title bar stands on, and the inactive one
equals its derivation exactly, so no seam opens in either direction. The
registry moves from 964 to 966, the render pairs from 81 to 83 with both new
ones already passing, and every theme now carries 991 keys.

## [1.0.3]

No colours changed in this release. The numbers that describe them caught up.

### Fixed

**The lowest contrast in the README was wrong.** The sentence says anywhere,
but the number behind it only ever looked at the 6 code roles. Comments sit
lower by design, and the true minimum anywhere is 4.07, a Stratum Light
comment, above its own floor of 4.0. Both this number and the key count are
computed at generation now, and the audit fails the moment the README
disagrees with either of them again. The same paragraph promises that none of
it comes from a hand written list; now that holds for the numbers in it too.

### Changed

**Both registries see the same 30 keywords.** Open VSX publishes the first 30
and silently drops the rest, so the list first got reordered to keep
spectrum, phosphor and emission inside the cut, and now the 3 past it are
gone entirely: the British spelling of a keyword already present, a repeat,
and pastel. The Marketplace and Open VSX finally describe the same package
with the same words.

**The manifest lists the families alphabetically.** The 58 entries sat in the
order the families were born, so finding one meant scanning the whole list.
Variants stay together, dark then light then the high contrast pair.

## [1.0.2]

A day of looking at the themes rather than measuring them.

### Fixed

**Merge conflicts.** The 2 halves were too close in colour to tell apart in 44
of the 58, and neither stood out from the background in 45. The rule only ever
checked the 2 marker lines, never the code between them, and compared the
colours before they were mixed with the background rather than after.

**Brackets.** 6 rainbow colours, so a warm monochrome family drew green and
cyan brackets. VS Code ships 3 and repeats them; Tapetum now does the same,
taking its 3 from the family's own palette.

**Unused code** was drawn at 45% where the documentation suggests 75%.

**Markdown headings** outshone body text in 27 of the 58. A heading may now
never carry more contrast against the background than the text around it.

**Error and warning colours** were saturated enough that Cherenkov Light had
drifted to magenta. The thin lines and small icons are capped now.

**Keyboard focus in lists was invisible.** No focus ring, and the focused row
had the same background as the selected one. An accessibility failure, not a
matter of taste.

**Buttons had no edge** and the scrolled pane shadow was off. Both restored
after a key by key comparison with Dark Modern.

**Notebook cells.** The cell is a gently raised surface again, its code on the
same background it would have in a normal file. The square output box and the
square overlays painted across cells on focus are gone.

**Sliders were see through.** The one over the minimap let 90% of it
show through. Each is now built by picking the tone that carries the right
weight, then painting it solid.

**The strip beside the minimap** had no surface of its own. It has one now, with
a dividing line, as in Dark Modern.

## [1.0.1]

Most of this release came from someone opening the themes in a real editor and
saying what hurt. That turned out to be a better test than any of the measuring
tools, which had been reporting everything clean.

### Added

**Download counts under the title.** 2 small badges, a box for installs on the
Marketplace and a downward arrow for downloads on Open VSX. The 2 shapes are
deliberate: the numbers count different things, and a reader should sense that
before reading the labels. Open VSX counts every fetch of the file, including
robots and mirrors, while the Marketplace counts people who actually installed
it, so the 2 will never line up and are not meant to be compared.

They refresh themselves. A workflow reads both registries each morning, and
commits only if a number actually moved, so the history does not fill up with
noise. The commit is made by the bot but credits the repository owner as
co-author, because the tooling behind it is his work.

Getting there was less obvious than it sounds. Hand drawn badge files turned out
to be impossible: the Marketplace refuses any README that points at an SVG from
outside its own list of trusted badge providers, and the packaging step catches
it, so the whole thing would have failed at publish time. Shields.io has also
quietly retired every Visual Studio Marketplace badge it used to serve. Neither
registry publishes a monthly figure either, only a running total.

### Fixed

**Diffs were hard to read.** In the diff editor a changed word sits on 2
tinted layers at once, the tint for the whole line and a stronger one for the
word itself. Nothing in the tooling had ever looked at the 2 of them together,
only at each on its own, so this went unnoticed. Comments were the worst hit,
dropping to 3.14 against inserted text in Fraunhofer and to 2.72 somewhere in
the collection.

The awkward part is that comments are placed right at their contrast floor on
purpose, so they recede. That leaves no headroom at all: any tint, however
faint, pushes them under. There is no arrangement that keeps both the tint and
the full contrast, so the tints are now chosen to hold every theme above the
level that was reported as too low, and no theme is worse than the one that
started the complaint.

**Brackets looked like a rainbow.** 6 colours, each a sixth of the way around
the colour wheel, with the saturation forced up. In a warm, almost monochrome
family like Safelight that meant green and cyan brackets in a theme that has
neither. VS Code itself only ships 3 bracket colours and repeats them, which
is the sensible thing to do, so Tapetum does that now, picking the 3 from
the family's own palette. Indent guides follow the same 3. Families that
chose their own ramp by hand keep it.

**Unused code was almost invisible** rather than merely dimmed. It was being
drawn at 45% while the VS Code documentation suggests 75%. Open a file
with a lot of unused imports and you could barely read it.

**Markdown headings were the brightest thing on screen.** They borrowed the
keyword colour, which in several families is lighter than ordinary text, so a
heading line glared. Headings now follow a simple rule: a heading is never
allowed more contrast than the body text around it. That was broken in 27 of the
58 themes.

**Errors and warnings shouted.** The colours they used were pushed hard enough
that in Cherenkov Light the error colour had drifted all the way to magenta.
Squiggles and small icons appear everywhere, so they are now calmed down. The
underlying status colour is untouched, so git decorations and diff tints keep
looking like themselves.

**The 2 halves of a merge conflict looked the same.** In a few themes, current
and incoming were near enough in colour to be indistinguishable, which rather
defeats the point. They are now pulled apart, and if the palette has no 2
colours far enough from each other, one of them gets rotated until it does.

**A stale number in the README.** It still claimed 729 colour keys long after
the count had grown to 964.

**A miscount in the docs.** Both the manifest and the changelog said 5 ways of
colouring code. There are 6. `signal` had been left off the list.

### Changed

**A shorter store description**, and `cursor` and `windsurf` added to the search
keywords, since the extension runs in both and those are the words people
actually type.

**5 new checks in the audit**, so none of the above can creep back. The
stacked layer check had only ever combined the selection with a few highlights
and never included comments, which is exactly why the diff problem stayed
invisible. It now looks at the real diff stack, and the bracket check has been
taught that 3 repeating colours is the intended answer, not a bug.

## [1.0.0]

58 themes instead of 8, 6 different ways of colouring code instead of 1, a
high contrast pair, and a verification pass that found bugs in the first release.

### Added

**24 new families**, each in a dark and a light variant, bringing the collection
to 28 families and 58 themes.

| Family | Drawn from | Scheme |
| --- | --- | --- |
| **Coherence** | 6 lines from 1 argon and krypton ion laser | grammar |
| **Valence** | Transition metals dissolved in water | grammar |
| **Hadal** | The depth at which each colour dies underwater | grammar |
| **Cinnabar** | Mineral pigments ground before synthetic chemistry | grammar |
| **Epitaxy** | A silicon wafer and real LED emission peaks | grammar |
| **Verdigris** | What copper turns into as it corrodes | grammar |
| **Cherenkov** | A reactor pool. No warm colour exists in it | grammar |
| **Aerogel** | Rayleigh scattering. Blue reflected, amber transmitted | grammar |
| **Cavitation** | Sonoluminescence, the flash of a collapsing bubble | grammar |
| **Noctiluca** | Light made by living things | grammar |
| **Incandescence** | The temperature scale of hot steel | grammar |
| **Safelight** | A darkroom under an OC filter | grammar |
| **Dichroic** | A dichroic filter. 2 hues in the whole of the code | grammar |
| **Provenance** | Where each symbol came from | provenance |
| **Stratum** | Sedimentary layers. Colour sits on nesting depth | tone |
| **Borrow** | Whether a thing can change, and where it is written to | borrow |
| **Palimpsest** | A scraped and rewritten manuscript | signal |
| **Silverpoint** | A silver stylus on prepared paper. No hue anywhere | tone |
| **Passepartout** | The mat around a framed photograph | grammar |
| **Effect** | Which code touches the world and which only computes | effect |
| **Cochineal** | Carminic acid, the first real scarlet Europe had | grammar |
| **Glacier** | Compressed glacier ice. Nothing in it is black | grammar |
| **Selenium** | Selenium toning. Hue rotates as tone drops | grammar |
| **Riso** | The 6 spot inks you can order for a duplicator | grammar |

**4 new colouring schemes.** Until now every theme answered one question: what
kind of symbol is this. A scheme is a property of the theme, so switching theme
switches the rule.

- `provenance` colours by where a symbol came from. Gold and bold for what you
  defined here, cyan and italic for what the language gave you, violet for what
  cannot change. Keywords are dimmed on purpose.
- `borrow` colours by mutability. Cold for frozen, warm for mutable, green and
  italic for borrowed parameters, and the name lights up at the exact point you
  write to it, using the `modification` semantic modifier.
- `effect` colours by side effect. `await`, `async`, `throw` and every mutation
  burn. Pure computation stays cold.
- `signal` scrapes boilerplate back toward the background so only the names you
  chose and the data stay lit.
- `tone` removes hue from the code entirely: 6 tones plus weight and italic.

**Colour coverage raised from 729 to 989 keys.** All 964 keys confirmed to exist
in VS Code 1.134.0 are now set, including bracket pair guides 4 to 6, indent
guides 2 to 6, window borders, the agent session surfaces, chart axes, voice
glow and the marker navigation headers. The previous registry of 729 keys was
itself incomplete, so the 100 percent coverage claimed in 0.1.0 was measured
against the wrong denominator.

**TextMate coverage raised from 55 rules over 183 scopes to 92 rules over 320
scopes**, measured at 98.3 percent of the non structural scopes emitted by the
125 grammars visible to the checker. Added coverage for log files, F#, Julia,
Pug, LaTeX, Clojure, Handlebars, snippets, dotenv, Markdown heading levels,
tables and math, C and C++ operators and preprocessor macros, regexp character
classes, JSDoc tags, CSS keyframe offsets and counters, Less variables and
unicode ranges, PHP attributes and namespaces, Objective-C protocols and R
namespaces.

**Verified against 15 languages whose grammars were installed for the purpose**,
not assumed. Rust, Go, Swift and Dart ship with VS Code. The other 11 were
installed and measured: Go modules, Svelte, Vue, Astro, Kotlin, Elixir, Zig,
Nix, Terraform, GraphQL and Prisma. 924 of their 939 scopes are covered, 98.4
percent, and 7 of the 15 reach 100 percent. What remains uncovered in them are
region markers such as `repeat-while` and `self-closing-tag`, which are not
tokens. Rules were added for GraphQL declarations and fragments, HCL and
Terraform functions, Kotlin packages, Zig error types, Go module operators and
Prisma scalar fields.

**2 high contrast variants**, `Tapetum Coherence High Contrast` and
`Tapetum Coherence High Contrast Light`, registered as `hc-black` and `hc-light`.
Pure black and pure white grounds, every border drawn in the contrast colour VS
Code uses for high contrast, and a palette rebuilt to clear APCA Lc 78 rather
than being a lifted version of the normal one. The light variant clears both
Lc 78 and WCAG 7 to 1 at the same time. Before this there was no high contrast
theme in the collection at all, which meant anyone who needs one could not use
Tapetum.

**APCA contrast, measured and enforced.** WCAG 2 computes relative luminance,
a model built for black text on white paper. It overestimates how legible light
text is on a dark background, which is exactly what a code editor does. The
project now measures APCA Lc alongside WCAG and holds a floor per role: Lc 55
for keywords, functions and strings, Lc 45 for types, numbers, tags and every
terminal colour. `tools/apca-check.mjs` verifies the implementation against the
published reference values and 6 properties of the model.

**A regression harness.** `tools/snapshot.mjs` records every colour, rule and
semantic selector of all 58 themes and reports, key by key, what changed and in
which themes. A change to one derivation that silently alters 40 themes now
shows up as a list rather than as a surprise. `tools/contact-sheet.mjs` renders
all 58 themes as rows in a single image so the whole collection can be scanned at
once for an outlier.

**Semantic token coverage measured against the real legend.** VS Code defines 23
semantic token types and 8 modifiers, and installed extensions declare more:
Terraform adds 13 types, Pylance 12, Nix 4. `tools/semantic-legend.mjs` reads all
of them and checks every scheme against the full set, accounting for `superType`
inheritance and the TextMate fallback mapping. Selectors per scheme went from 29
to between 45 and 59.

**Automatic depth ramp.** When a family's 6 syntax colours are too close to tell
bracket nesting levels apart, the generator now derives a dedicated ramp instead:
a hue rotation for colourful families, an equal delta E lightness ladder for the
achromatic ones.

**New verification tools**, all reading the installed VS Code rather than a
hand written list.

- `tools/extract-keys.mjs` derives the full colour key registry from every
  bundled JavaScript file, the workbench stylesheet, the Microsoft themes and the
  bundled extension manifests
- `tools/audit.mjs` checks structure: manifest against files on disk, duplicate
  labels, byte identical themes, that each scheme really produces different
  rules, that declared overrides reached the output, and that the README has not
  fallen behind
- `tools/deep.mjs` checks each theme individually across semantic tokens,
  109 foreground and background sibling pairs, stacked overlays, terminal colours
  over the terminal selection, git decorations, bracket levels, minimap markers
  and diff washes
- `tools/deep-compare.mjs` runs the same checks over every theme Microsoft ships
- `tools/scope-audit.mjs` simulates TextMate precedence over all 7096 real
  grammar scopes and reports rules that never win, rules that are always
  shadowed, and scopes no grammar emits
- `tools/semantic-legend.mjs` reads the semantic token legend out of VS Code and
  the installed extensions and checks each scheme against it
- `tools/apca.mjs` and `tools/apca-check.mjs` measure APCA Lc per theme and
  verify the implementation
- `tools/apca-lift.mjs` raises colours that sit below the APCA floor, with a
  movement budget so a colour is corrected rather than replaced
- `tools/snapshot.mjs` and `tools/contact-sheet.mjs` are the regression harness
- `tools/gif-slim.mjs` reads a GIF block by block and reports its real structure.
  It refuses to drop frames when they are partial, which is the case here, because
  dropping one would lose the pixels it carries and unravel the animation
- `tools/grammar-coverage.mjs` reports scope coverage per language
- `tools/grammar-scopes.mjs` extracts every scope from every grammar, reading
  both the grammars bundled with VS Code and the extensions you have installed,
  so coverage is measured against the languages you actually use
- `tools/png-write.mjs` writes the PNG files behind the contact sheet
- `tools/build-readme.mjs` generates the README from the palettes and the stories
- `tools/vscode-path.mjs` locates the VS Code installation on macOS, Windows and
  Linux, including VSCodium, snap and flatpak

### Fixed

- **Quantum Light shipped with the error and warning colours identical.** Both
  resolved to `#af4900`, so a red squiggle and a yellow one looked the same, as
  did the gutter and Problems icons. Status colours are now assigned so no 2
  ever land on the same role.
- **A muted foreground could be lightened when it should have been darkened.**
  The helper picked its direction from the luminance of the surface rather than
  from the polarity of the theme, which produced near white text on a light
  background whenever a surface sat near mid grey.
- **Muted foregrounds were measured against the editor background** rather than
  against the hardest surface they can land on, so `descriptionForeground`,
  `commandCenter.foreground` and `textPreformat` fell below the floor on hover
  surfaces.
- **15 colour keys did nothing.** `hover.background`, `shadow.small`,
  `testing.message.error.decorationForeground` and 12 others do not exist in
  VS Code. Removed.
- **78 real colour keys were never set** and fell back to VS Code defaults.
- **Stratum's depth ramp never reached the generator**, so the one family whose
  entire idea is colour by nesting depth was using its own near monochrome syntax
  colours for bracket levels.
- **Git decorations collided.** Renamed matched untracked in 22 themes. The 7
  slots that must differ are now assigned distinctly, with hue rotation when a
  palette has no spare colour, while keeping the pairs VS Code itself ties
  together.
- **The secondary multi cursor was too dim** to read the character under it.
- **`editor.findMatchForeground` was not legible** over the match background.
- **The Rust lifetime rule never matched anything.** It named
  `storage.modifier.lifetime.rust` and `entity.name.lifetime.rust`, while the
  Rust grammar emits `entity.name.type.lifetime.rust` and
  `punctuation.definition.lifetime.rust`. Every `'a` in Rust code has been
  falling back to the plain foreground since the first release.
- **7 more TextMate scope names were wrong** even for bundled languages, among
  them `punctuation.definition.key-value.yaml`, which the YAML grammar does not
  emit, `beginning.punctuation.definition.quote.markdown` and
  `keyword.other.DDL.sql`, which is too specific to match
  `keyword.other.DDL.create.II.sql`.
- **The scope extractor had a blind spot.** It only read `name` and
  `contentName` fields, missing scopes declared elsewhere in a grammar. Rewritten
  to walk every value, which raised the visible grammar count from 71 to 125 and
  the scope count from 6561 to 7780. Every coverage number before this was
  optimistic.
- **High contrast exposed a bug that affected the whole generator.** Theme
  polarity was decided by comparing the variant name to the string `dark`, so a
  variant called `hcDark` was treated as a light theme and every derived surface
  came out inverted. Input fields were white on white.
- **52 syntax colours and 24 terminal colours were below the APCA floor**, all of
  them in dark themes. Every light theme already passed. 50 of the 52 needed less
  than 8 delta E of movement, which is below the threshold where a colour reads as
  changed. 3 roles are exempt by design and recorded as such: the keyword in
  Effect, Palimpsest and Provenance is dimmed on purpose, because that is the
  point of those schemes.
- **The grammar scheme handled almost no semantic modifiers.** `declaration`,
  `static`, `abstract`, `async` and `documentation` were unstyled, and 7 token
  types including the standard `label` had no rule at all. For comparison, the
  themes shipped with VS Code declare between 0 and 4 semantic selectors and
  handle no modifiers.
- **The terminal had a different background from the panel it sits in**, so a step
  was visible right under the row of panel tabs. VS Code registers
  `terminal.background` with a null default, which means it takes the panel
  background, and the themes shipped with VS Code set the 2 to the same value.
  Tapetum had tied the terminal to the editor background instead. Fixed in all 58,
  and the audit now fails if the 2 ever drift more than 1 delta E apart.
- **The seam checker was case sensitive** and matched only keys ending in
  `Background`, so every key ending in `.background` was silently skipped. That is
  why the terminal seam was never reported.
- **The bright terminal colours were lightened by a fixed amount** regardless of
  what they landed on. On a light theme that pushes them toward the background.
  Each one now stops at the largest step that still clears 3.2 to 1 on the real
  terminal background, and the APCA floor for terminal colours is measured there
  too rather than against the editor.
- **Every branch pill in the Source Control graph was unreadable, in all 58
  themes.** VS Code draws `scmGraph.historyItemRefColor` as the pill background
  and writes the label in `scmGraph.historyItemHoverLabelForeground`, which
  defaults to the panel background. Tapetum had the 2 the other way round, so a
  light theme produced a black pill with black text and a dark theme a pale pill
  with pale text. The worst measured 1.00 to 1, meaning fully invisible. All 174
  pills now clear 4.5 to 1 and the 3 ref colours are at least 12 delta E apart.
- **The graph curves used syntax colours**, which in the near monochrome families
  made the branches indistinguishable. They now follow the bracket depth ramp,
  which is guaranteed to be distinct in every theme.
- **The remote indicator in the status bar could read as success or as error.**
  It was tied to the theme accent, which comes out green in Persistence and
  Noctiluca and red in Cochineal, Riso and Effect, on a chip that also says
  Disconnected. 21 of 58 were affected. The indicator now falls back to the
  theme's info colour, and to a blue if that is green too, so no theme can claim a
  state the label contradicts.
- **No rule is dead any more.** Before this pass, 2 rules never won for any real
  scope. Microsoft's own themes carry between 7 and 21 such rules each.
- Contrast raised on `statusBar.noFolderForeground`, the testing error badge,
  `notificationCenterHeader.foreground` and `editorBracketMatch.foreground`.
- Diff inserted and removed washes are now separated by at least 10 delta E,
  raising the wash strength when a palette's added and deleted colours are close.
- The terminal selection no longer drowns the ANSI colours.

**Screenshots for 2 more families.** Cochineal and Passepartout now have their
own captures in both variants, bringing the number of families shown in the
README to 6.

**2 recordings of the whole collection**, 1 dark and 1 light, that scroll
the theme picker while VS Code applies each theme live. They sit after every
family and before the section on colouring schemes, so the page is readable
before 20 MB of animation starts loading.

### Changed

- Display name is now **Tapetum Theme**. The extension identity,
  `tuguidragos.tapetum`, and every theme label are unchanged, so no one loses
  their selected theme.
- The README title is now taken from the manifest `displayName`, so the listing,
  the repository and the extension all read **Tapetum Theme**. The audit fails if
  they ever drift apart.
- The 28 palette strip images and the tool that generated them are gone. Real
  screenshots and the colour tables carry the same information without the
  invented graphics.
- README rewritten and now generated. The 6 families that carry screenshots come
  first, in the order Quantum, Cochineal, Fraunhofer, Persistence, Anodise,
  Passepartout. Every family has its story and a full colour table covering all of
  its variants. The reading order is declared separately from the palette order,
  so rearranging the page never touches a theme file.
- The colour key registry is derived from the installed editor on every run
  instead of being a stored list, so it cannot fall behind a VS Code release.
- Indent guide levels 2 to 6 now follow the bracket depth ramp, so nesting reads
  the same way in the gutter as it does in the code.
- The release workflow runs `analyze`, `audit`, `deep`, the snapshot comparison and the APCA self check before packaging, so a
  broken theme cannot reach either registry. The grammar coverage check is
  skipped when VS Code is not installed, which is the case on a build runner.
- The developer tooling runs on macOS, Windows and Linux. It used to have the
  macOS application path written into 3 files. It now locates VS Code,
  VSCodium and Insiders per platform, including snap and flatpak, and accepts a
  `VSCODE_APP` override.
- This changelog is checked by `tools/audit.mjs`, which fails if the manifest
  version has no entry, if the newest entry is not the manifest version, or if a
  family is missing from it.

## [0.1.0]

First release. 8 themes, 4 families in dark and light, drawn from emission
spectra, oscilloscope phosphors, anodised titanium and solar absorption lines.
Hand placed colours, measured contrast, all 729 known colour keys covered.

- **Quantum**, the emission lines of heated gases
- **Fraunhofer**, the absorption lines in sunlight
- **Persistence**, oscilloscope phosphor decay
- **Anodise**, interference colours on anodised titanium
