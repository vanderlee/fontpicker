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

See [the standalone demo](standalone.html) and [the jQuery UI demo](index.html).

Copyright © 2011–2016 Martijn W. van der Lee. Licensed under the MIT license.
