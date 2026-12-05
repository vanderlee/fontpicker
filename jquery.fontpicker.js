/*!
 * FontPicker jQuery UI wrapper
 * Copyright (c) Martijn W. van der Lee. Licensed under the MIT.
 */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) {
        module.exports = factory(require('./fontpicker.js'));
    } else if (typeof define === 'function' && define.amd) {
        define(['jquery', './fontpicker'], function ($, FontPicker) {
            return factory(FontPicker)($);
        });
    } else {
        root.installFontPicker = factory(root.FontPicker);
        if (root.jQuery?.widget) root.installFontPicker(root.jQuery);
    }
}(globalThis, function (FontPicker) {
    'use strict';

    return function installFontPicker($) {
        if (!FontPicker) throw new TypeError('Load fontpicker.js before installing FontPicker');
        if (!$?.widget) throw new TypeError('Load jQuery UI Widget Factory before installing FontPicker');
        if ($.vanderlee?.fontpicker?.FontPicker === FontPicker) return $.vanderlee.fontpicker;

        $.fontpicker = FontPicker;
        const widget = $.widget('vanderlee.fontpicker', {
            options: FontPicker.prototype.options,
            widgetEventPrefix: 'fontpicker',

            _create() {
                new FontPicker(this.element[0], this.options, {
                    attach: picker => {
                        this.picker = picker;
                        this.options = picker.options;
                    },
                    trigger: (name, event, detail) => this._trigger(name, event, {...detail, fontPicker: this}),
                    select: selector => $(selector).get(),
                    decorate: element => {
                        if ($.fn.button) $(element).find('button').addBack('button').button();
                    },
                    remove: element => $(element).stop(true, false).remove(),
                    effect: (dialog, options) => {
                        const effect = options.showAnim;
                        if (!$.effects?.effect?.[effect]) return false;
                        $(dialog).hide().show(effect, options.showOptions, options.duration);
                        return true;
                    },
                    position: (dialog, position, anchor) => {
                        if (!position || !$.ui?.position) return false;
                        $(dialog).position({...position, of: position.of === 'element' ? anchor : position.of || anchor});
                        return true;
                    },
                    draggable: (dialog, handle, options) => {
                        if ($.fn.draggable) $(dialog).draggable({handle, containment: options.containment});
                    }
                });
            },

            _setOption(name, value) { this.picker.option(name, value); },
            _destroy() { this.picker.destroy(); },
            open() { this.picker.open(); },
            close(cancel) { this.picker.close(cancel); },
            setFont(css) { this.picker.setFont(css); },
            getFont() { return this.picker.getFont(); },
            enable() { this.picker.enable(); },
            disable() { this.picker.disable(); }
        });
        widget.FontPicker = FontPicker;
        Object.defineProperty(widget.prototype, 'font', {
            get() { return this.picker?.font; }
        });
        return widget;
    };
}));
