/*!
 * FontPicker
 * Copyright (c) Martijn W. van der Lee. Licensed under the MIT.
 */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) {
        module.exports = factory();
    } else {
        const entry = Symbol.for('vanderlee-fontpicker');
        root[entry] ??= factory();
        root.FontPicker = root[entry];
        if (typeof define === 'function' && define.amd) define([], () => root[entry]);
    }
}(globalThis, function () {
    'use strict';

    FontPicker.regional = {
        '': {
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
        }
    };

    FontPicker.families = {
        'default': [
            { name: 'Arial',
                faces: ['Arial', 'Helvetica', 'sans-serif']
            },
            { name: 'Arial Black',
                faces: ['Arial Black', 'Gadget', 'sans-serif']
            },
            { name: 'Comic Sans MS',
                faces: ['Comic Sans MS', 'cursive', 'sans-serif']
            },
            { name: 'Courier New',
                faces: ['Courier New', 'Courier', 'monospace']
            },
            { name: 'Georgia',
                faces: ['Georgia', 'serif']
            },
            { name: 'Impact',
                faces: ['Impact', 'Charcoal', 'sans-serif']
            },
            { name: 'Lucida Console',
                faces: ['Lucida Console', 'Monaco', 'monospace']
            },
            { name: 'Lucida Sans Unicode',
                faces: ['Lucida Sans Unicode', 'Lucida Grande', 'sans-serif']
            },
            { name: 'Palatino Linotype',
                faces: ['Palatino Linotype', 'Book Antiqua', 'Palatino', 'serif']
            },
            { name: 'Tahoma',
                faces: ['Tahoma', 'Geneva', 'sans-serif']
            },
            { name: 'Times New Roman',
                faces: ['Times New Roman', 'Times', 'serif']
            },
            { name: 'Trebuchet MS',
                faces: ['Trebuchet MS', 'Helvetica', 'sans-serif']
            },
            { name: 'Verdana',
                faces: ['Verdana', 'Geneva', 'sans-serif']
            }
        ]
    };

    FontPicker.partslists = {
        'full': ['header', 'family', 'style', 'size', 'settings', 'preview', 'footer'],
        'popup': ['family', 'style', 'size', 'settings', 'preview', 'footer'],
        'inline': ['family', 'style', 'size', 'settings', 'preview']
    };

    FontPicker.prototype.options = {
        altField: '', // selector for DOM elements which matches changes.
        altOnChange: true, // true to update on each change, false to update only on close.
        autoOpen: false, // Open dialog automatically upon creation
        buttonImage: 'images/ui-fontpicker.png',
        buttonImageOnly: false,
        buttonText: null, // Text on the button and/or title of button image.
        revert: undefined,
        closeOnEscape: true, // Close the dialog when the escape key is pressed.
        closeOnOutside: true, // Close the dialog when clicking outside the dialog (not for inline)
        duration: 'fast',
        families: FontPicker.families.default,
        inlineFrame: true, // Show a border and background when inline.
        layout: {
            family: [0, 0, 1, 1], // Left, Top, Width, Height (in table cells).
            style: [1, 0, 1, 1],
            size: [2, 0, 1, 1],
            settings: [0, 1, 3, 1],
            preview: [0, 2, 3, 1]
        },
        modal: false, // Modal dialog?
        nullable: true,
        parts: '', // leave empty for automatic selection
        preview: null,
        regional: '',
        settings: {
            'character': [
                'color',
                'letter-spacing',
                'small-caps',
                'underline',
                'overline',
                'line-through'
            ],
            'paragraph': [
                'line-height'
            ]
        },
        showAnim: 'fadeIn',
        showCancelButton: true,
        showNoneButton: false,
        showOn: 'focus click alt', // 'focus', 'click', 'button', 'alt', 'all'
        showOptions: {},
        sizes: [6, 7, 8, 9, 10, 11, 12, 14, 16, 18, 21, 24, 36, 48, 60, 72],
        styles: [
            { name: 'Normal',
                weight: 'normal',
                style: 'normal'
            },
            { name: 'Bold',
                weight: 'bold',
                style: 'normal'
            },
            { name: 'Italic',
                weight: 'normal',
                style: 'italic'
            },
            { name: 'Bold italic',
                weight: 'bold',
                style: 'italic'
            }
        ],
        title: null,

        cancel:             null,
            close:              null,
        init: null,
            ok:                 null,
        open:               null,
        select:             null,
        stop: null
    };

    const defaults = {
        'color': '',
        'font-family': '',
        'font-size': '',
        'font-style': 'normal',
        'font-variant': 'normal',
        'font-weight': 'normal',
        'letter-spacing': 'normal',
        'line-height': 'normal',
        'text-decoration': 'none'
    };
    const properties = Object.keys(defaults);

    function cssValue(value) {
        return Array.isArray(value) ? value.map(face =>
            /^[\w-]+$/.test(face) ? face : JSON.stringify(face)).join(',') : value;
    }

    function serialize(css) {
        return properties.filter(name => css[name]).map(name =>
            name + ':' + cssValue(css[name])).join(';');
    }

    class Font {
        constructor(style, document = globalThis.document) {
            this.document = document;
            this.set = false;
            this.setCss(style);
        }

        setCss(source) {
            const element = this.document.createElement('span');
            const node = source?.jquery ? source[0] : source;
            if (node?.nodeType === 1) {
                const computed = node.ownerDocument.defaultView.getComputedStyle(node);
                for (const name of properties) {
                    const computedName = name === 'text-decoration' ? 'text-decoration-line' : name;
                    const value = node.style.getPropertyValue(name) || computed.getPropertyValue(computedName);
                    element.style.setProperty(name, value);
                }
            } else if (typeof source === 'string') {
                element.style.cssText = source;
            } else {
                const css = source?.css || source || {};
                for (const name of properties) {
                    if (css[name]) element.style.setProperty(name, cssValue(css[name]));
                }
            }
            this.css = {};
            for (const name of properties) {
                let value = element.style.getPropertyValue(name);
                if (name === 'text-decoration' && !element.style.getPropertyValue('text-decoration-line')) continue;
                if (!value || value === defaults[name]) continue;
                if (name === 'line-height' && /^\d*\.?\d+$/.test(value)) {
                    value = Number((Number(value) * 100).toFixed(8)) + '%';
                }
                if (name === 'color') {
                    // Resolve named colors using an isolated style context.
                    const container = this.document.createElement('div');
                    container.hidden = true;
                    container.append(element);
                    this.document.documentElement.append(container);
                    value = this.document.defaultView.getComputedStyle(element).color || value;
                    container.remove();
                }
                this.css[name] = value;
            }
        }

        equals(font) {
            return Boolean(font && this.set === font.set && this.getCss() === font.getCss());
        }

        getCss() {
            return serialize(this.css);
        }

        copy() {
            const copy = Object.create(Font.prototype);
            copy.document = this.document;
            copy.set = this.set;
            copy.css = Object.fromEntries(Object.entries(this.css).map(([name, value]) =>
                [name, Array.isArray(value) ? value.slice() : value]));
            return copy;
        }
    }

    FontPicker.Font = Font;

    function create(parent, tag, className, text) {
        const element = parent.ownerDocument.createElement(tag);
        if (className) element.className = className;
        if (text !== undefined) element.textContent = text;
        parent.append(element);
        return element;
    }

    function button(parent, className, text, action) {
        const control = create(parent, 'button', className, text);
        control.type = 'button';
        control.addEventListener('click', action);
        return control;
    }

    function applyFont(element, css) {
        for (const name of properties) {
            element.style.setProperty(name, cssValue(css[name]) || '');
        }
    }

    function popupPosition(picker) {
        const anchor = (picker.trigger || picker.element).getBoundingClientRect();
        const {dialog} = picker;
        const {innerWidth, innerHeight} = picker.document.defaultView;
        const left = Math.max(0, Math.min(anchor.left, innerWidth - dialog.offsetWidth));
        const top = anchor.bottom + dialog.offsetHeight > innerHeight && anchor.top > innerHeight - anchor.bottom
            ? Math.max(0, anchor.top - dialog.offsetHeight) : anchor.bottom;
        Object.assign(dialog.style, {left: left + 'px', top: top + 'px'});
    }

    function FontPicker(element, options = {}, adapter = {}) {
        if (typeof element === 'string') element = globalThis.document.querySelector(element);
        if (!element || element.nodeType !== 1) throw new TypeError('FontPicker requires an element');
        this.element = element;
        this.document = element.ownerDocument;
        this.adapter = adapter;
        this.options = {...FontPicker.prototype.options, ...options};
        this.input = element.matches('input, textarea');
        this.inline = this.options.inline ?? (!this.input && !element.textContent.trim());
        this.originalDisabled = element.getAttribute('disabled');
        this.options.disabled = Boolean(this.options.disabled || element.matches(':disabled'));
        this.font = this.parseFont(this.options.css ?? this.options.font ??
            (this.input ? element.value : this.inline ? '' : element));
        this.inputValue = this.input ? element.value : null;
        this.opened = false;
        adapter.attach?.(this);
        if (this.inline) {
            this.opened = true;
            this.render();
        } else {
            this.bindTriggers();
        }
        this.syncDisabled();
        this.updateAlt();
        this.emit('init');
        if (this.options.autoOpen) this.open();
    }

    Object.assign(FontPicker.prototype, {
        translate(name) {
            const {regional} = FontPicker;
            return regional[this.options.regional]?.[name] ?? regional[''][name] ?? name;
        },

        targets() {
            const {altField} = this.options;
            if (!altField) return [];
            if (typeof altField === 'string') return this.adapter.select?.(altField) ??
                Array.from(this.document.querySelectorAll(altField));
            return altField.nodeType ? [altField] : Array.from(altField);
        },

        parseFont(css) {
            const font = css instanceof Font ? css.copy() : new Font(css, this.document);
            font.set = css instanceof Font ? css.set : Boolean(font.getCss());
            return font;
        },

        getFont() {
            return this.font.set ? this.font.getCss() : '';
        },

        setFont(css) {
            this.change(this.parseFont(css));
        },

        option(name, value) {
            if (arguments.length === 0) return {...this.options};
            if (typeof name === 'object') {
                for (const [key, entry] of Object.entries(name)) this.option(key, entry);
                return this;
            }
            if (arguments.length === 1) return this.options[name];
            if (name === 'disabled') return value ? this.disable() : this.enable();
            if (name === 'css' || name === 'font') {
                this.options[name] = value;
                this.setFont(value);
                return this;
            }
            this.options[name] = value;
            if (!this.inline && ['showOn', 'buttonText', 'buttonImage', 'buttonImageOnly', 'buttonClass', 'regional'].includes(name)) {
                this.bindTriggers();
            }
            if (this.dialog) this.render();
            if (name === 'altField' || name === 'altOnChange') this.updateAlt();
            return this;
        },

        enable() {
            this.options.disabled = false;
            this.syncDisabled();
            return this;
        },

        disable() {
            this.options.disabled = true;
            this.syncDisabled();
            return this;
        },

        syncDisabled() {
            const disabled = Boolean(this.options.disabled);
            if ('disabled' in this.element) this.element.disabled = disabled;
            if (this.trigger) this.trigger.disabled = disabled;
            if (this.dialog) {
                this.dialog.classList.toggle('ui-fontpicker-disabled', disabled);
                for (const control of this.dialog.querySelectorAll('input, select, button')) {
                    control.disabled = disabled;
                }
            }
        },

        emit(name, event) {
            const css = this.font.set ? this.font.copy().css : {};
            const detail = {style: this.getFont(), css, fontPicker: this};
            if (this.adapter.trigger) return this.adapter.trigger(name, event, detail);
            const notification = new this.document.defaultView.CustomEvent('fontpicker' + name, {
                bubbles: true, detail
            });
            this.element.dispatchEvent(notification);
            this.options[name]?.call(this.element, notification, detail);
        },

        updateAlt(force = false) {
            if (!force && !this.options.altOnChange) return;
            for (const target of this.targets()) {
                if (target.matches('input, textarea')) target.value = this.getFont();
                else applyFont(target, this.font.set ? this.font.css : {});
            }
        },

        change(font, event, write = true) {
            if (font.equals(this.font)) {
                if (write) this.writeHost(false);
                return;
            }
            this.font = font;
            this.options.font = this.getFont();
            if (write) this.writeHost(true);
            this.updateAlt(this.inline || !this.opened);
            this.repaint(event?.target);
            this.emit('select', event);
            this.emit('stop', event);
        },

        writeHost(notify) {
            if (this.input && this.element.value !== this.getFont()) {
                this.element.value = this.getFont();
                this.inputValue = this.element.value;
                if (notify) this.element.dispatchEvent(new this.document.defaultView.Event('change', {bubbles: true}));
            } else if (!this.input && !this.inline) {
                applyFont(this.element, this.font.set ? this.font.css : {});
            }
        },

        changeCss(css, event) {
            const font = this.font.copy();
            for (const [name, value] of Object.entries(css)) {
                if (value) font.css[name] = value;
                else delete font.css[name];
            }
            font.set = Boolean(font.getCss());
            this.change(font, event);
        },

        uses(option, name) {
            const tokens = String(this.options[option] ?? '').split(/\s+/);
            return tokens.includes(name) || tokens.includes('all') ||
                (tokens.includes('both') && ['click', 'focus', 'button', 'alt'].includes(name));
        },

        bindTriggers() {
            this.triggers?.abort();
            if (this.trigger) {
                if (this.adapter.remove) this.adapter.remove(this.trigger);
                else this.trigger.remove();
                this.trigger = null;
            }
            this.triggers = new this.document.defaultView.AbortController();
            const {signal} = this.triggers;
            const toggle = (type, event) => {
                if (this.opened && this.uses('hideOn', type)) this.close(false, event);
                else this.open(event);
            };
            for (const type of ['focus', 'click']) {
                if (this.uses('showOn', type)) this.element.addEventListener(type, event => toggle(type, event), {signal});
            }
            if (this.uses('hideOn', 'focus')) {
                this.element.addEventListener('focusout', event => {
                    if (!this.dialog?.contains(event.relatedTarget) &&
                        !this.trigger?.contains(event.relatedTarget)) this.close();
                }, {signal});
            }
            if (this.uses('showOn', 'button')) {
                const label = this.options.buttonText || this.translate('button');
                const trigger = this.document.createElement('button');
                trigger.type = 'button';
                trigger.className = ['ui-fontpicker-trigger', this.options.buttonClass].filter(Boolean).join(' ');
                trigger.setAttribute('aria-label', label);
                trigger.setAttribute('aria-expanded', String(this.opened));
                if (this.options.buttonImage) {
                    const image = create(trigger, 'img');
                    image.src = this.options.buttonImage;
                    image.alt = '';
                }
                if (!this.options.buttonImageOnly || !this.options.buttonImage) trigger.append(label);
                trigger.addEventListener('click', event => toggle('button', event), {signal});
                this.element.after(trigger);
                this.trigger = trigger;
                this.adapter.decorate?.(trigger);
            }
            this.element.addEventListener('input', event => {
                if (this.input && !this.options.disabled) {
                    this.inputValue = this.element.value;
                    this.change(this.parseFont(this.inputValue), event, false);
                }
            }, {signal});
            this.document.addEventListener('click', event => {
                if (this.uses('showOn', 'alt') && this.targets().some(target => target.contains(event.target))) {
                    toggle('alt', event);
                }
            }, {signal});
            this.syncDisabled();
        },

        open(event) {
            if (this.opened || this.options.disabled || this.restoringFocus || this.destroyed) return this;
            if (this.input && this.element.value !== this.inputValue) {
                this.inputValue = this.element.value;
                this.font = this.parseFont(this.inputValue);
            }
            this.previousFocus = this.document.activeElement;
            this.committed = this.font.copy();
            this.hostValue = this.input ? this.element.value : this.element.getAttribute('style');
            this.opened = true;
            this.render();
            this.animateOpen();
            this.trigger?.setAttribute('aria-expanded', 'true');
            this.emit('open', event);
            return this;
        },

        close(cancel = false, event) {
            if (!this.opened || this.inline) return this;
            const restoreFocus = this.dialog.contains(this.document.activeElement);
            this.opened = false;
            this.removeDialog();
            if (restoreFocus && event?.type !== 'pointerdown') {
                this.restoringFocus = true;
                this.previousFocus?.focus();
                this.restoringFocus = false;
            }
            this.trigger?.setAttribute('aria-expanded', 'false');
            if (cancel) {
                this.font = this.committed.copy();
                this.options.font = this.getFont();
                if (this.input) {
                    const changed = this.element.value !== this.hostValue;
                    this.element.value = this.hostValue;
                    this.inputValue = this.hostValue;
                    if (changed) this.element.dispatchEvent(new this.document.defaultView.Event('change', {bubbles: true}));
                } else if (this.hostValue === null) this.element.removeAttribute('style');
                else this.element.setAttribute('style', this.hostValue);
            } else {
                this.writeHost(true);
            }
            this.updateAlt(true);
            this.emit(cancel ? 'cancel' : 'ok', event);
            this.emit('close', event);
            return this;
        },

        animateOpen() {
            const {showAnim, duration} = this.options;
            if (!showAnim || this.document.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
            if (this.adapter.effect?.(this.dialog, this.options)) return;
            if (showAnim === 'fadeIn' || showAnim === 'fade') {
                this.dialog.animate?.([{opacity: 0}, {opacity: 1}],
                    typeof duration === 'number' ? Math.max(0, duration) : duration === 'slow' ? 600 : 200);
            }
        },

        removeDialog() {
            this.popupEvents?.abort();
            if (this.dialog) {
                if (this.adapter.remove) this.adapter.remove(this.dialog);
                else this.dialog.remove();
                this.dialog = null;
            }
            this.overlay?.remove();
            this.overlay = null;
        },

        destroy() {
            if (this.destroyed) return;
            this.destroyed = true;
            this.triggers?.abort();
            this.removeDialog();
            if (this.trigger) {
                if (this.adapter.remove) this.adapter.remove(this.trigger);
                else this.trigger.remove();
                this.trigger = null;
            }
            this.opened = false;
            if (this.originalDisabled === null) this.element.removeAttribute('disabled');
            else this.element.setAttribute('disabled', this.originalDisabled);
        },

        render() {
            this.removeDialog();
            const parent = this.inline ? this.element : this.document.body;
            const frame = !this.inline || this.options.inlineFrame;
            this.dialog = create(parent, 'div', 'ui-fontpicker ' +
                (this.inline ? 'ui-fontpicker-inline' : 'ui-fontpicker-popup') +
                (frame ? ' ui-fontpicker-frame ui-widget ui-widget-content ui-corner-all' : ''));
            this.views = [];
            const title = this.options.title || this.translate('title');
            if (!this.inline) {
                this.dialog.setAttribute('role', 'dialog');
                this.dialog.setAttribute('aria-label', title);
            }
            const list = this.options.parts;
            const parts = Array.isArray(list) ? list : FontPicker.partslists[list] ||
                FontPicker.partslists[this.inline ? 'inline' : 'popup'];
            if (parts.includes('header')) this.renderHeader(title);
            const grid = create(this.dialog, 'div', 'ui-fontpicker-grid');
            for (const name of parts) {
                const Part = FontPicker.parts[name];
                if (!Part) continue;
                const cell = create(grid, 'div', 'ui-fontpicker-' + name + '-container');
                const position = this.options.layout[name];
                if (position) {
                    cell.style.gridColumn = (position[0] + 1) + ' / span ' + position[2];
                    cell.style.gridRow = (position[1] + 1) + ' / span ' + position[3];
                }
                const part = new Part(this, cell);
                part.init?.();
                this.views.push(part);
            }
            if (parts.includes('footer') && !this.inline) this.renderFooter();
            this.adapter.decorate?.(this.dialog);
            this.repaint();
            this.syncDisabled();
            if (!this.inline) this.bindPopup();
        },

        renderHeader(title) {
            const header = create(this.dialog, 'div', 'ui-dialog-titlebar ui-widget-header');
            create(header, 'span', 'ui-dialog-title', title);
            if (!this.inline && this.options.showCloseButton) {
                button(header, 'ui-dialog-titlebar-close', this.translate('cancel'),
                    event => this.close(this.options.revert, event));
            }
            if (!this.inline && this.options.draggable) this.adapter.draggable?.(this.dialog, header, this.options);
        },

        renderFooter() {
            const footer = create(this.dialog, 'div', 'ui-fontpicker-footer');
            if (this.options.showNoneButton && this.options.nullable) {
                button(footer, 'ui-fontpicker-special-none', this.translate('none'),
                    event => this.change(this.parseFont(''), event));
            }
            if (this.options.showCancelButton) {
                button(footer, 'ui-fontpicker-cancel', this.translate('cancel'), event => this.close(true, event));
            }
            button(footer, 'ui-fontpicker-ok', this.translate('ok'), event => this.close(false, event));
        },

        repaint(active) {
            for (const view of this.views || []) view.repaint?.(active);
        },

        bindPopup() {
            const {document, dialog} = this;
            const window = document.defaultView;
            this.popupEvents = new window.AbortController();
            const {signal} = this.popupEvents;
            if (this.options.modal) {
                dialog.setAttribute('aria-modal', 'true');
                this.overlay = create(document.body, 'div', 'ui-fontpicker-overlay ui-widget-overlay');
                dialog.tabIndex = -1;
                dialog.focus();
            }
            const position = () => {
                if (!this.adapter.position?.(dialog, this.options.position, this.trigger || this.element)) {
                    popupPosition(this);
                }
            };
            position();
            window.addEventListener('resize', position, {signal});
            window.addEventListener('scroll', position, {signal, capture: true});
            document.addEventListener('pointerdown', event => {
                if (this.options.closeOnOutside && !this.options.modal &&
                    ![dialog, this.element, this.trigger, ...this.targets()].some(node => node?.contains(event.target))) {
                    this.close(this.options.revert, event);
                }
            }, {signal});
            document.addEventListener('keydown', event => {
                if (event.key === 'Escape' && this.options.closeOnEscape) {
                    this.close(this.options.revert ?? true, event);
                    event.preventDefault();
                } else if (event.key === 'Enter' && this.options.okOnEnter &&
                    (dialog.contains(event.target) || event.target === this.element) && !event.target.matches('button')) {
                    this.close(false, event);
                    event.preventDefault();
                } else if (event.key === 'Tab' && event.target === this.element && !this.options.modal) {
                    this.close(false, event);
                } else if (event.key === 'Tab' && this.options.modal) {
                    const controls = [...dialog.querySelectorAll('input:not(:disabled), select:not(:disabled), button:not(:disabled)')];
                    const first = controls[0] || dialog;
                    const last = controls.at(-1) || dialog;
                    if (event.shiftKey ? event.target === first || event.target === dialog :
                        event.target === last || event.target === dialog) {
                        (event.shiftKey ? last : first).focus();
                        event.preventDefault();
                    }
                }
            }, {signal});
        }
    });

    function choice(picker, parent, name, choices, update, value) {
        const label = create(parent, 'label', '', picker.translate(name));
        const text = create(label, 'input', 'ui-fontpicker-' + name + '-text');
        text.type = 'text';
        const select = create(parent, 'select', 'ui-fontpicker-' + name + '-select');
        select.setAttribute('aria-label', picker.translate(name));
        select.size = 8;
        for (const item of choices) create(select, 'option', '', item).value = item;
        select.addEventListener('change', event => update(select.value, event));
        text.addEventListener('input', event => update(text.value, event));
        text.addEventListener('change', event => {
            update(text.value, event);
            text.value = value();
        });
        return {repaint(active) {
            const current = value();
            if (active !== text) text.value = current;
            select.value = current;
        }};
    }

    const settingNames = {
        color: 'color',
        'line-height': 'line-height',
        'letter-spacing': 'letter-spacing',
        'small-caps': 'font-variant',
        underline: 'text-decoration',
        overline: 'text-decoration',
        'line-through': 'text-decoration'
    };

    FontPicker.parts = {
        family: function (picker, parent) {
            const families = picker.options.families;
            const names = families.map(family => family.name);
            if (picker.options.nullable) names.unshift('');
            return choice(picker, parent, 'family', names, (text, event) => {
                const name = text.trim();
                if (!name && !picker.options.nullable) return;
                const family = families.find(item => item.name.toLowerCase() === name.toLowerCase());
                const value = new Font({'font-family': name}, picker.document).css['font-family'];
                if (name && !family && !value) return;
                picker.changeCss({'font-family': family?.faces.slice() || value}, event);
            }, () => {
                const family = picker.font.css['font-family'] || '';
                const first = (Array.isArray(family) ? family[0] : family.split(',')[0]).replace(/^['"]|['"]$/g, '');
                return families.find(item => item.name.toLowerCase() === first.toLowerCase())?.name ||
                    (Array.isArray(family) ? family.join(', ') : family);
            });
        },

        style: function (picker, parent) {
            const {styles} = picker.options;
            return choice(picker, parent, 'style', styles.map(style => style.name), (text, event) => {
                const style = styles.find(item => item.name.toLowerCase() === text.trim().toLowerCase());
                if (style) picker.changeCss({
                    'font-weight': style.weight === 'normal' ? null : style.weight,
                    'font-style': style.style === 'normal' ? null : style.style
                }, event);
            }, () => {
                const weight = picker.font.css['font-weight'] || 'normal';
                const style = picker.font.css['font-style'] || 'normal';
                return styles.find(item => item.weight === weight && item.style === style)?.name ||
                    [weight, style].filter(value => value !== 'normal').join(' ');
            });
        },

        size: function (picker, parent) {
            const sizes = picker.options.nullable ? ['', ...picker.options.sizes] : picker.options.sizes;
            return choice(picker, parent, 'size', sizes.map(String), (text, event) => {
                const size = text.trim();
                if (!size && !picker.options.nullable) return;
                const raw = /^\d*\.?\d+$/.test(size) ? size + 'px' : size;
                const value = new Font({'font-size': raw}, picker.document).css['font-size'];
                if (!size || value) picker.changeCss({'font-size': value}, event);
            }, () => (picker.font.css['font-size'] || '').replace(/^(\d*\.?\d+)px$/, '$1'));
        },

        settings: function (picker, parent) {
            const repaint = [];
            for (const [group, names] of Object.entries(picker.options.settings)) {
                const fieldset = create(parent, 'fieldset', 'ui-fontpicker-settings');
                create(fieldset, 'legend', '', picker.translate('settings-' + group));
                for (const name of names) {
                    if (!Object.hasOwn(settingNames, name)) continue;
                    const property = settingNames[name];
                    const label = create(fieldset, 'label', '', picker.translate('setting-' + name));
                    const input = create(label, 'input', 'ui-fontpicker-setting-' + name);
                    const checkbox = name !== property;
                    input.type = checkbox ? 'checkbox' : 'text';
                    input.addEventListener('change', event => {
                        let value = input.value.trim();
                        if (checkbox) {
                            const words = new Set((picker.font.css[property] || '').split(/\s+/).filter(Boolean));
                            if (input.checked) words.add(name);
                            else words.delete(name);
                            value = [...words].join(' ');
                        } else {
                            if (/^-?\d*\.?\d+$/.test(value) && name !== 'color') {
                                value += name === 'line-height' ? '%' : 'px';
                            }
                            const font = new Font({[property]: value}, picker.document);
                            if (value && value !== defaults[property] && !font.css[property]) {
                                input.value = picker.font.css[property] || '';
                                return;
                            }
                            value = font.css[property];
                        }
                        picker.changeCss({[property]: value}, event);
                        if (!checkbox) input.value = picker.font.css[property] || '';
                    });
                    repaint.push(active => {
                        const value = picker.font.css[property] || '';
                        if (checkbox) input.checked = value.split(/\s+/).includes(name);
                        else if (active !== input) input.value = value;
                    });
                }
            }
            return {repaint(active) {
                for (const update of repaint) update(active);
            }};
        },

        preview: function (picker, parent) {
            const outer = create(parent, 'div', 'ui-fontpicker-preview-outer');
            const sample = create(outer, 'div', 'ui-fontpicker-preview-text',
                picker.options.preview ?? picker.translate('preview'));
            return {repaint() {
                applyFont(sample, picker.font.set ? picker.font.css : {});
            }};
        }
    };

    return FontPicker;
}));
