# Fontpicker

Fontpicker edits font CSS in a popup or inline, with a live preview and an optional jQuery UI widget. It supports font family, size, weight, style, text color, line height, letter spacing, small caps, and text decoration.

## Standalone

Load the stylesheet, Picker Core, and `fontpicker.js`, then pass an element or selector to the constructor. An input or textarea opens as a popup. An empty container defaults to inline.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@vanderlee/picker-core@0.1.0/style.css">
<link rel="stylesheet" href="jquery.fontpicker.css">
<input id="font" aria-label="Font CSS" value="font-size: 18px">
<p id="sample">Sample text</p>
<script src="https://cdn.jsdelivr.net/npm/@vanderlee/picker-core@0.1.0/index.js"></script>
<script src="fontpicker.js"></script>
<script>
  const picker = new FontPicker('#font', {
    showOn: 'button',
    buttonImage: '',
    showNoneButton: true,
    altField: '#sample'
  });
</script>
```

With a bundler use `import FontPicker from 'fontpicker'` and load `@vanderlee/picker-core/style.css` before `fontpicker/style.css`. CommonJS consumers can use `require('fontpicker')`.

## jQuery UI

For browser scripts, load jQuery and the jQuery UI Widget Factory, followed by Picker Core, `fontpicker.js`, and `jquery.fontpicker.js`. For package imports use the installer.

```js
import installFontPicker from 'fontpicker/jquery-ui';

installFontPicker(jQuery); // The Widget Factory must already be loaded.
jQuery('#font').fontpicker({ showNoneButton: true });
jQuery('#font').fontpicker('setFont', 'font-family: Georgia; font-size: 24px');
```

The optional jQuery UI theme styles the widget. Button, Position and Draggable are used when available.

## API

Both interfaces expose `open()`, `close(cancel)`, `getFont()`, `setFont(css)`, `enable()`, `disable()`, `option(name, value)`, and `destroy()`. Pass `true` to `close` to restore the value from before the popup opened. `getFont()` returns a CSS declaration string or an empty string after clearing.

Set `inline` to override mode, `parts` to choose a preset (`full`, `popup`, or `inline`) or a list of parts, and `layout` to override their grid coordinates using `[column, row, width, height]`. Configure `families`, `styles`, `sizes`, `settings`, `preview`, and `regional` to customize the controls. Load the locale script after the core for English (`en`) or Dutch (`nl`). An `altField` receives CSS declarations in an input or textarea, and font styles on other elements. With `altOnChange: false`, a popup updates it when closing.

The `init`, `open`, `select`, `stop`, `ok`, `cancel`, and `close` callbacks receive `(event, detail)`. The detail includes `style`, `css`, and `fontPicker`. A standalone instance also dispatches DOM events such as `fontpickerselect` on its host element. The widget dispatches the corresponding jQuery events.

## Typography controls

Use the family search to filter names and fallback faces. The picker remembers up to five recent families per instance. Popup edits enter the list when saved, and inline edits enter it as they are made. Set `recentLimit: 0` to hide the list.

The preview accepts custom text without changing the selected font CSS. Set `editablePreview: false` for a fixed preview. Open **Font CSS** to enter declarations directly. Values such as `font-weight: normal`, `text-decoration: none`, `inherit`, and unitless line height are preserved. **Clear font styles** removes the picker's supported declarations and restores the normal CSS cascade. The clear action is available when `nullable` is enabled. Presets replace the current font styles and follow the same save and cancel behavior as other edits.

Supply your own web font sources, style list, and axis ranges through `families`. Sources use the [FontFace constructor syntax](https://developer.mozilla.org/en-US/docs/Web/API/FontFace/FontFace) and load when their family is selected. Families defined in page CSS can omit `webFonts`. Loaded faces are reused in the same document. When a face fails to load, its CSS family stack remains available for browser fallback. Axis edits serialize to `font-variation-settings`.

```js
new FontPicker('#font', {
  families: [
    ...FontPicker.families.default,
    {
      name: 'Editorial',
      faces: ['Editorial', 'Georgia', 'serif'],
      webFonts: [
        { source: 'url(/fonts/editorial.woff2)', descriptors: { weight: '100 900' } }
      ],
      styles: [
        { name: 'Regular', weight: '400' },
        { name: 'Semibold', weight: '600' }
      ],
      axes: { wght: { label: 'Weight', min: 100, max: 900, default: 400 } }
    }
  ],
  presets: [
    { name: 'Article title', css: 'font-family: Editorial, Georgia, serif; font-size: 32px; font-weight: 600' },
    { name: 'Body text', css: 'font-family: Georgia, serif; font-size: 16px; line-height: 1.5' }
  ]
});
```

By default the built-in part presets include `axes` and `css`. Include those names explicitly when using a custom `parts` list. The axes part appears only for families with axis metadata.

## Catalog and target preview

The family field is a combobox. Type to filter the results, use Up and Down to navigate, and press Enter to choose the highlighted family. Enter also accepts a custom CSS family name or stack that you type. Escape dismisses the list. In a popup, a second Escape cancels the edit by default. From the host field, Alt+Down opens the popup and moves focus to the family field.

Give catalog entries a `category` and a `scripts` array to enable category and writing-system filters. A script filter uses the declared metadata for the selected family. A fallback face or an installed font with unknown coverage does not count as a match. The supplied category and script strings serve as filter labels.

```js
new FontPicker('#font', {
  families: [
    {
      name: 'Editorial',
      faces: ['Editorial', 'Georgia', 'serif'],
      category: 'Serif',
      scripts: ['Latin', 'Greek'],
      features: [{ tag: 'tnum', label: 'Tabular numbers' }, { tag: 'ss01', label: 'Stylistic set 1' }]
    }
  ],
  collections: [{ name: 'Brand fonts', families: ['Editorial'] }],
  favorites: ['Editorial'],
  favoritesKey: 'example-font-favorites',
  previewTarget: '#article',
  localFonts: true
});
```

- **Collections and favorites.** Collections refer to catalog entries by name. Users can toggle the selected catalog family's favorite status and filter by favorites. Favorites are per instance by default. Set an application-specific `favoritesKey` to persist them in the current site's local storage.
- **OpenType features.** The controls use the selected family's `features` metadata and write `font-feature-settings`. Default clears that tag's explicit setting. On and Off write explicit values. Include `features` in a custom `parts` list to show the panel.
- **Target preview.** Pass an element, selector, or collection to `previewTarget` to preview edits on the actual text. Save keeps the edits, and Cancel restores the target's previous inline font declarations. Destroying a picker with an open popup also rolls back the preview. The target option takes precedence when an element also appears in `altField`. For a selection managed by an editor, pass the element representing that selection.
- **Installed fonts.** `localFonts: true` shows a **Browse installed fonts** button in browsers that expose the Local Font Access API. Permission is requested when the user uses that button. Imported family names stay in the picker instance. The configured catalog remains available if access is denied or unavailable.

## Editor integration

Use `preserveCss: true` for authored CSS declaration strings or inline styles. The picker retains the declaration text and adds overrides for edited properties, carrying forward the original priority. Clearing a property backed by a shorthand adds an `unset` override so other shorthand values stay in effect. The default normalized CSS output remains available for integrations that consume only font declarations.

Pass `selection` as an array of CSS strings, font property objects, or elements to edit a selection with differing styles. Fontpicker shows mixed fields and leaves them out of the patch until the user edits them. With a selection configured, the host acts as a control and the editor owns the document changes. Supply a new `selection` through `option()` when the editor selection changes.

```js
new FontPicker('#font-button', {
  inline: false,
  showOn: 'click',
  selection: [
    'font-size: 16px; font-weight: normal',
    'font-size: 20px; font-weight: bold'
  ],
  commit(event, {changes}) {
    // Apply this property patch as one undoable editor transaction.
    editor.applyFontPatch(changes);
  }
});
```

A popup emits one `fontpickercommit` event after saving changed styles. A canceled popup emits no commit. Standalone inline edits commit as they are made. The commit detail includes `changes` (CSS property names mapped to values or `null` to clear), `priorities`, and `previousStyle`. Applications with their own undo and rendering can omit `previewTarget` and apply the patch in the commit handler.

The preview offers sample, paragraph, and heading layouts. Set `previewLayout` and the pixel width `previewWidth` to choose their starting values. Preview layout and text are UI state independent of the selected CSS.

## Browser tests

Run `npm ci`, `npx playwright install`, and `npm run test:browser` to run the Chromium, Firefox, and WebKit checks. CI installs each browser's system dependencies. The suite covers narrowed viewports, keyboard focus and selection, forced colors where the engine supports emulation, and a 5,000-family catalog.

See [the standalone demo](standalone.html) and [the jQuery UI demo](index.html).

Copyright © 2011–2016 Martijn W. van der Lee. Licensed under the MIT license.

### Updating the shared popup code

FontPicker bundles popup positioning from `vanderlee/picker-core`.
From the Picker Core checkout, run `node scripts/sync.js fontpicker ../fontpicker`
and commit the updated bundle.

### Picker Core runtime

FontPicker uses `@vanderlee/picker-core` for its dialog lifecycle and keeps
its typography controls, editor state, and CSS preview logic in FontPicker.
Load Picker Core’s `index.js` before `fontpicker.js` for classic scripts. For
browser modules, map `@vanderlee/picker-core` to Picker Core’s `index.mjs`
before importing `fontpicker.mjs`. npm resolves the dependency automatically.
