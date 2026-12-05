(function (FontPicker) {
	'use strict';
	if (!FontPicker) return;
	FontPicker.regional['en'] = {
		'ok': 'OK',
		'cancel': 'Cancel',
		'none': 'None',
		'button': 'Font',
		'title': 'Pick a font',
		'family': 'Family:',
		'style': 'Style:',
		'size': 'Size:',
		'unit-pixel': 'px',
		'unit-percentage': '%',
		'settings-character': 'Character',
		'settings-paragraph': 'Paragraph',
		'setting-color': 'Color',
		'setting-line-height': 'Line height',
		'setting-letter-spacing': 'Letter spacing',
		'setting-small-caps': 'Small caps',
		'setting-underline': 'Underline',
		'setting-overline': 'Overline',
		'setting-line-through': 'Strike through',
		'preview': 'The quick brown fox jumps\nover the lazy dog.'
	};
}(typeof module === 'object' && module.exports ? require('../fontpicker.js') : globalThis.FontPicker));
