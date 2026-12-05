# Fontpicker

Fontpicker edits font CSS in a popup or inline, with a live preview and an optional jQuery UI widget. It supports font family, size, weight, style, text color, line height, letter spacing, small caps, and text decoration.

## Standalone

Load the stylesheet and `fontpicker.js`, then pass an element or selector to the constructor. An input or textarea opens as a popup. An empty container defaults to inline.

```html
<link rel="stylesheet" href="jquery.fontpicker.css">
<input id="font" aria-label="Font CSS" value="font-size: 18px">
<p id="sample">Sample text</p>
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

With a bundler use `import FontPicker from 'fontpicker'` and `import 'fontpicker/style.css'`. CommonJS consumers can use `require('fontpicker')`.

## jQuery UI

For browser scripts, load jQuery and the jQuery UI Widget Factory, followed by `fontpicker.js` and `jquery.fontpicker.js`. For package imports use the installer.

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

See [the standalone demo](standalone.html) and [the jQuery UI demo](index.html).

Copyright © 2011–2016 Martijn W. van der Lee. Licensed under the MIT license.
