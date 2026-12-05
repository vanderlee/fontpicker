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
            'search-families': 'Search or enter a font family',
            'default-family': 'Inherit font family',
            'family-category': 'Category',
            'family-script': 'Script',
            'family-collection': 'Collection',
            'all-families': 'All fonts',
            'all-categories': 'All categories',
            'all-scripts': 'All scripts',
            'favorite-font': 'Favorite font',
            'favorites': 'Favorites',
            'browse-local-fonts': 'Browse installed fonts',
            'installed-fonts': 'Installed fonts',
            'local-loading': 'Looking for installed fonts…',
            'local-empty': 'No additional installed fonts found.',
            'local-unavailable': 'Installed fonts are unavailable.',
            'font-features': 'OpenType features',
            'feature-default': 'Default',
            'feature-on': 'On',
            'feature-off': 'Off',
            'no-families': 'No matching fonts',
            'recent-families': 'Recent fonts',
            'font-loading': 'Loading font…',
            'font-load-error': 'Some font faces could not be loaded.',
            'font-axes': 'Variable font axes',
            'preview-text': 'Preview text',
            'preview-layout': 'Preview layout',
            'preview-sample': 'Sample',
            'preview-paragraph': 'Paragraph',
            'preview-heading': 'Heading',
            'preview-width': 'Preview width (px)',
            'mixed': 'Mixed',
            'font-css': 'Font CSS',
            'apply-css': 'Apply CSS',
            'reset-font': 'Clear font styles',
            'invalid-css': 'Enter supported font CSS or clear the styles.',
            'presets': 'Typography presets',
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
            { name: 'Arial', category: 'sans-serif',
                faces: ['Arial', 'Helvetica', 'sans-serif']
            },
            { name: 'Arial Black', category: 'sans-serif',
                faces: ['Arial Black', 'Gadget', 'sans-serif']
            },
            { name: 'Comic Sans MS', category: 'cursive',
                faces: ['Comic Sans MS', 'cursive', 'sans-serif']
            },
            { name: 'Courier New', category: 'monospace',
                faces: ['Courier New', 'Courier', 'monospace']
            },
            { name: 'Georgia', category: 'serif',
                faces: ['Georgia', 'serif']
            },
            { name: 'Impact', category: 'sans-serif',
                faces: ['Impact', 'Charcoal', 'sans-serif']
            },
            { name: 'Lucida Console', category: 'monospace',
                faces: ['Lucida Console', 'Monaco', 'monospace']
            },
            { name: 'Lucida Sans Unicode', category: 'sans-serif',
                faces: ['Lucida Sans Unicode', 'Lucida Grande', 'sans-serif']
            },
            { name: 'Palatino Linotype', category: 'serif',
                faces: ['Palatino Linotype', 'Book Antiqua', 'Palatino', 'serif']
            },
            { name: 'Tahoma', category: 'sans-serif',
                faces: ['Tahoma', 'Geneva', 'sans-serif']
            },
            { name: 'Times New Roman', category: 'serif',
                faces: ['Times New Roman', 'Times', 'serif']
            },
            { name: 'Trebuchet MS', category: 'sans-serif',
                faces: ['Trebuchet MS', 'Helvetica', 'sans-serif']
            },
            { name: 'Verdana', category: 'sans-serif',
                faces: ['Verdana', 'Geneva', 'sans-serif']
            }
        ]
    };

    FontPicker.partslists = {
        'full': ['header', 'family', 'style', 'size', 'axes', 'features', 'settings', 'preview', 'css', 'footer'],
        'popup': ['family', 'style', 'size', 'axes', 'features', 'settings', 'preview', 'css', 'footer'],
        'inline': ['family', 'style', 'size', 'axes', 'features', 'settings', 'preview', 'css']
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
        collections: [],
        favorites: [],
        favoritesKey: '',
        localFonts: false,
        inlineFrame: true, // Show a border and background when inline.
        layout: {
            family: [0, 0, 1, 1], // Left, Top, Width, Height (in table cells).
            style: [1, 0, 1, 1],
            size: [2, 0, 1, 1],
            axes: [0, 1, 3, 1],
            features: [0, 2, 3, 1],
            settings: [0, 3, 3, 1],
            preview: [0, 4, 3, 1],
            css: [0, 5, 3, 1]
        },
        modal: false, // Modal dialog?
        nullable: true,
        parts: '', // leave empty for automatic selection
        preview: null,
        previewTarget: null,
        previewLayout: 'sample',
        previewWidth: 320,
        preserveCss: false,
        selection: null,
        editablePreview: true,
        presets: [],
        recentLimit: 5,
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
        commit: null,
        init: null,
            ok:                 null,
        open:               null,
        select:             null,
        stop: null
    };

    const defaults = {
        'color': '',
        'font-family': '',
        'font-feature-settings': 'normal',
        'font-size': '',
        'font-stretch': 'normal',
        'font-style': 'normal',
        'font-variant': 'normal',
        'font-variation-settings': 'normal',
        'font-weight': 'normal',
        'letter-spacing': 'normal',
        'line-height': 'normal',
        'text-decoration': 'none'
    };
    const properties = Object.keys(defaults);
    const cssWideKeywords = new Set(['inherit', 'initial', 'unset', 'revert', 'revert-layer']);

    function cssValue(value) {
        return Array.isArray(value) ? value.map(face =>
            /^[\w-]+$/.test(face) ? face : JSON.stringify(face)).join(',') : value;
    }

    function serialize(css) {
        return properties.filter(name => css[name]).map(name =>
            name + ':' + cssValue(css[name])).join(';');
    }

    function withoutDeclarations(source, omitted) {
        const tokens = /\/\*[\s\S]*?\*\/|"(?:[^"\\]|\\[\s\S])*"|'(?:[^'\\]|\\[\s\S])*'|\\[\s\S]|[()[\]{};]/g;
        let result = '';
        let start = 0;
        let depth = 0;
        function keep(end) {
            const declaration = source.slice(start, end);
            const parts = /^((?:\s|\/\*[\s\S]*?\*\/)*)([\w-]+)\s*:/.exec(declaration);
            result += parts && omitted.has(parts[2].toLowerCase()) ? parts[1] : declaration;
            start = end;
        }
        for (const match of source.matchAll(tokens)) {
            const [token] = match;
            if ('([{'.includes(token)) depth++;
            else if (')]}'.includes(token)) depth = Math.max(0, depth - 1);
            else if (token === ';' && !depth) keep(match.index + token.length);
        }
        keep(source.length);
        return result;
    }

    function declarationChanges(before, after) {
        const changes = {};
        for (const name of properties) {
            if (after.mixed?.has(name)) continue;
            const value = after.set ? cssValue(after.css[name]) || null : null;
            const oldValue = before.set ? cssValue(before.css[name]) || null : null;
            if (before.mixed?.has(name) || value !== oldValue || after.priorities[name] !== before.priorities[name]) {
                changes[name] = value;
            }
        }
        return changes;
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
                    const explicit = node.style.getPropertyValue(name);
                    const value = computed.getPropertyValue(computedName);
                    const initial = name === 'font-stretch' && value === '100%';
                    if (explicit || (!initial && value !== defaults[name])) {
                        element.style.setProperty(name, explicit || value);
                    }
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
            this.priorities = {};
            for (const name of properties) {
                let value = element.style.getPropertyValue(name);
                const priority = element.style.getPropertyPriority(name);
                if (priority) this.priorities[name] = priority;
                if (!value) continue;
                if (name === 'color' && /^[a-z]+$/i.test(value) &&
                    value.toLowerCase() !== 'currentcolor' && !cssWideKeywords.has(value)) {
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
            return Boolean(font && this.set === font.set && this.getCss() === font.getCss() &&
                properties.every(name => Boolean(this.mixed?.has(name)) === Boolean(font.mixed?.has(name))));
        }

        getCss() {
            return this.authored ?? serialize(this.css);
        }

        copy() {
            const copy = Object.create(Font.prototype);
            copy.document = this.document;
            copy.set = this.set;
            copy.priorities = {...this.priorities};
            if (this.mixed) copy.mixed = new Set(this.mixed);
            if (this.authored !== undefined) {
                copy.authored = this.authored;
                copy.source = this.source;
                copy.edits = new Map(this.edits);
            }
            copy.css = Object.fromEntries(Object.entries(this.css).map(([name, value]) =>
                [name, Array.isArray(value) ? value.slice() : value]));
            return copy;
        }
    }

    FontPicker.Font = Font;

    function editAuthored(font, edits, document) {
        const patches = new Map(font.edits);
        for (const [name, value] of Object.entries(edits)) {
            if (!value || cssValue(value) !== cssValue(font.css[name])) patches.set(name, value);
        }
        const removed = new Set([...patches].filter(([, value]) => !value).map(([name]) => name));
        const source = withoutDeclarations(font.source, removed);
        const original = document.createElement('span').style;
        original.cssText = font.source;
        const remaining = document.createElement('span').style;
        remaining.cssText = source;
        const overrides = [];
        for (let [name, value] of patches) {
            const fontShorthand = name.startsWith('font-') && name !== 'font-feature-settings' &&
                name !== 'font-variation-settings';
            const priority = original.getPropertyPriority(name) ||
                (fontShorthand && original.getPropertyPriority('font'));
            if (!value && (remaining.getPropertyValue(name) ||
                (fontShorthand && remaining.getPropertyValue('font')))) value = 'unset';
            if (value) overrides.push(name + ':' + cssValue(value) + (priority ? ' !important' : ''));
        }
        const separator = source.trim() && !source.trimEnd().endsWith(';') ? ';' : '';
        const css = overrides.length ? source + separator + overrides.join(';') : source;
        const result = new Font(css, document);
        result.authored = css;
        result.source = font.source;
        result.edits = patches;
        result.set = Boolean(css.trim());
        return result;
    }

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

    const previewProperties = properties.filter(name => name !== 'text-decoration').concat(
        ['text-decoration-line', 'text-decoration-style', 'text-decoration-color', 'text-decoration-thickness']
    );

    function captureFontStyles(element) {
        const {style} = element;
        const declarations = previewProperties.map(name =>
            [name, style.getPropertyValue(name), style.getPropertyPriority(name)]);
        const hadStyle = element.hasAttribute('style');
        return () => {
            for (const [name, value, priority] of declarations) style.setProperty(name, value, priority);
            if (!hadStyle && !style.length) element.removeAttribute('style');
        };
    }

    function applyPreview(element, previous, css) {
        for (const name of properties) {
            if (previous[name] || css[name]) {
                element.style.setProperty(name, cssValue(css[name]) || '');
            }
        }
    }

    function firstFace(value = '') {
        if (Array.isArray(value)) return value[0] || '';
        const match = /^\s*(?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|([^,]+))/.exec(value);
        return (match?.[1] ?? match?.[2] ?? match?.[3]?.trim() ?? '').replace(/\\(["'\\])/g, '$1');
    }

    function familyFaces(family) {
        return family.faces?.length ? family.faces : [family.name];
    }

    const fontLoads = new WeakMap();

    function loadFamily(document, family) {
        if (!family?.webFonts?.length) return null;
        const {FontFace} = document.defaultView;
        if (!FontFace || !document.fonts) return Promise.resolve(false);
        const cache = fontLoads.get(document) || new Map();
        fontLoads.set(document, cache);
        const name = familyFaces(family)[0];
        const loads = family.webFonts.map(({source, descriptors}) => {
            const key = JSON.stringify([name, source, descriptors]);
            if (!cache.has(key)) {
                const load = Promise.resolve().then(() => new FontFace(JSON.stringify(name), source, descriptors).load())
                    .then(face => {
                        document.fonts.add(face);
                        return true;
                    }).catch(() => {
                        cache.delete(key);
                        return false;
                    });
                cache.set(key, load);
            }
            return cache.get(key);
        });
        return Promise.all(loads).then(results => results.every(Boolean));
    }

    // BEGIN GENERATED PICKER CORE
    // Source: vanderlee/picker-core @ 839f88a86c580c4d0dd2d52d10ecc5142c26e902
    /*! Picker Core | Copyright (c) Martijn van der Lee | MIT */
    function placePopup(dialog, options) {
        const anchor = options.of;
        if (!anchor) return;
        const document = dialog.ownerDocument;
        const window = document.defaultView;
        const viewport = {left: 0, top: 0, width: window.innerWidth, height: window.innerHeight};
        const target = anchor === window || anchor === document ? viewport : anchor.getBoundingClientRect();
        const bounds = options.within?.getBoundingClientRect?.() || viewport;
        const popup = dialog.getBoundingClientRect();
        const ratios = {left: 0, top: 0, center: 0.5, right: 1, bottom: 1};

        function alignment(value, axis, size) {
            const words = (value || 'center').trim().split(/\s+/);
            if (words.length === 1) {
                if (/^(top|bottom)/.test(words[0])) words.unshift('center');
                else words.push('center');
            }
            const word = words[axis];
            const match = /^(left|right|top|bottom|center)?([+-][\d.]+%?)?$/.exec(word);
            const offset = parseFloat(match?.[2]) || 0;
            return {ratio: ratios[match?.[1]] ?? 0.5, offset: match?.[2]?.endsWith('%') ? offset * size / 100 : offset};
        }

        const collisions = (options.collision || 'flip').split(/\s+/);
        const coordinates = ['left', 'top'].map((side, index) => {
            const dimension = index === 0 ? 'width' : 'height';
            const at = alignment(options.at, index, target[dimension]);
            const my = alignment(options.my, index, popup[dimension]);
            const collision = collisions[index] || collisions[0];
            const min = bounds[side];
            const max = min + bounds[dimension] - popup[dimension];
            const overflow = value => Math.max(min - value, 0) + Math.max(value - max, 0);
            let position = target[side] + at.ratio * target[dimension] - my.ratio * popup[dimension] + at.offset + my.offset;
            if (collision.includes('flip')) {
                const flipped = target[side] + (1 - at.ratio) * target[dimension] -
                    (1 - my.ratio) * popup[dimension] - at.offset - my.offset;
                if (overflow(flipped) < overflow(position)) position = flipped;
            }
            return collision.includes('fit') ? Math.max(min, Math.min(max, position)) : position;
        });
        dialog.style.left = '0px';
        dialog.style.top = '0px';
        const origin = dialog.getBoundingClientRect();
        const position = {left: coordinates[0] - origin.left, top: coordinates[1] - origin.top};
        if (options.using) options.using.call(dialog, position);
        else {
            dialog.style.left = position.left + 'px';
            dialog.style.top = position.top + 'px';
        }
    }

    /*! Picker Core | Copyright (c) Martijn van der Lee | MIT */
    function observePopupPosition(dialog, position, signal) {
        if (signal.aborted) return;
        const window = dialog.ownerDocument.defaultView;
        position();
        if (signal.aborted) return;

        if (window.ResizeObserver) {
            const observer = new window.ResizeObserver(position);
            observer.observe(dialog);
            signal.addEventListener('abort', () => observer.disconnect(), {once: true});
        }
        window.addEventListener('resize', position, {signal});
        window.addEventListener('scroll', position, {signal, capture: true});
    }
    // END GENERATED PICKER CORE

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
        this.font = this.options.selection?.length ? this.readSelection() :
            this.parseFont(this.options.css ?? this.options.font ?? (this.input ? element.value : this.inline ? '' : element));
        this.inputValue = this.input ? element.value : null;
        this.opened = false;
        this.recentFamilies = [];
        this.localFamilies = [];
        this.favorites = this.readFavorites();
        this.previewStyles = new Map();
        this.updateWebFont();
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

        elements(value) {
            if (!value) return [];
            if (typeof value === 'string') return this.adapter.select?.(value) ??
                Array.from(this.document.querySelectorAll(value));
            return value.nodeType ? [value] : Array.from(value);
        },

        targets() {
            return this.elements(this.options.altField);
        },

        previewTargets() {
            return this.elements(this.options.previewTarget).filter(element => element?.style);
        },

        capturePreview() {
            this.previewStyles = new Map(this.previewTargets().map(element => [element, captureFontStyles(element)]));
        },

        restorePreview() {
            for (const restore of this.previewStyles.values()) restore();
            this.previewStyles.clear();
        },

        updatePreview(previous) {
            const css = this.font.set ? this.font.css : {};
            if (this.options.selection?.length) {
                const before = this.opened && !this.inline ? this.committed : previous;
                const changes = declarationChanges(before, this.font);
                if (this.opened && !this.inline) {
                    for (const [element, restore] of this.previewStyles) {
                        restore();
                        this.applySelectionPreview(element, changes);
                    }
                } else {
                    for (const element of this.previewTargets()) this.applySelectionPreview(element, changes);
                }
                return;
            }
            if (this.opened && !this.inline) {
                for (const [element, restore] of this.previewStyles) {
                    restore();
                    applyPreview(element, this.committed.set ? this.committed.css : {}, css);
                }
            } else {
                for (const element of this.previewTargets()) applyPreview(element, previous.set ? previous.css : {}, css);
            }
        },

        applySelectionPreview(element, changes) {
            for (const [name, value] of Object.entries(changes)) {
                element.style.setProperty(name, value || '', element.style.getPropertyPriority(name));
            }
        },

        readFavorites() {
            const {favorites, favoritesKey} = this.options;
            if (favoritesKey) {
                try {
                    const stored = JSON.parse(this.document.defaultView.localStorage.getItem(favoritesKey));
                    if (Array.isArray(stored)) {
                        return new Set(stored.filter(name => typeof name === 'string').map(name => name.toLowerCase()));
                    }
                } catch {
                    // A blocked or invalid store falls back to the configured favorites.
                }
            }
            return new Set(favorites.map(name => name.toLowerCase()));
        },

        toggleFavorite(family) {
            const name = family.name.toLowerCase();
            if (this.favorites.has(name)) this.favorites.delete(name);
            else this.favorites.add(name);
            if (this.options.favoritesKey) {
                try {
                    this.document.defaultView.localStorage.setItem(this.options.favoritesKey,
                        JSON.stringify([...this.favorites]));
                } catch {
                    // The current picker can still keep favorites in memory.
                }
            }
            this.repaint();
        },

        async browseLocalFonts() {
            const window = this.document.defaultView;
            if (!this.options.localFonts || this.options.disabled || this.localFontStatus === 'local-loading' ||
                typeof window.queryLocalFonts !== 'function') return;
            const token = {};
            this.localFontRequest = token;
            this.localFontStatus = 'local-loading';
            try {
                // Request access directly from the Browse button's click handler.
                const request = window.queryLocalFonts();
                this.repaint();
                const fonts = await request;
                if (this.destroyed || this.localFontRequest !== token) return;
                const catalog = new Map(this.options.families.map(family => [family.name.toLowerCase(), family]));
                const families = new Map();
                for (const {family} of fonts) {
                    if (family && !catalog.has(family.toLowerCase())) {
                        families.set(family.toLowerCase(), {name: family});
                    }
                }
                this.localFamilies = [...families.values()].sort((a, b) => a.name.localeCompare(b.name));
                this.localFontStatus = this.localFamilies.length ? null : 'local-empty';
            } catch {
                if (this.destroyed || this.localFontRequest !== token) return;
                this.localFontStatus = 'local-unavailable';
            }
            this.localFontRequest = null;
            this.repaint();
            return this.localFamilies.length > 0 && !this.localFontStatus;
        },

        parseFont(css) {
            const source = this.options.preserveCss && css?.nodeType === 1 ? css.getAttribute('style') || '' : css;
            const font = source instanceof Font ? source.copy() : new Font(source, this.document);
            if (this.options.preserveCss && typeof source === 'string') {
                font.authored = source;
                font.source = source;
                font.edits = new Map();
            }
            font.set = source instanceof Font ? source.set : Boolean(font.getCss().trim());
            return font;
        },

        readSelection() {
            const selected = this.options.selection.map(css => new Font(css, this.document));
            const common = new Font('', this.document);
            common.mixed = new Set();
            for (const name of properties) {
                const value = selected[0].css[name];
                if (selected.some(font => cssValue(font.css[name]) !== cssValue(value))) common.mixed.add(name);
                else if (value) common.css[name] = value;
            }
            common.set = Boolean(common.getCss());
            return common;
        },

        commitChanges(before, event) {
            const changes = declarationChanges(before, this.font);
            if (Object.keys(changes).length || before.getCss() !== this.font.getCss()) {
                this.emit('commit', event, {changes, previousStyle: before.set ? before.getCss() : '',
                    priorities: {...this.font.priorities}});
            }
        },

        getFont() {
            return this.font.set ? this.font.getCss() : '';
        },

        selectedFamily() {
            const first = firstFace(this.font.css['font-family']).toLowerCase();
            return this.options.families.find(family =>
                first === family.name.toLowerCase() || first === familyFaces(family)[0].toLowerCase()) ||
                this.localFamilies.find(family => first === family.name.toLowerCase());
        },

        rememberFamily() {
            const value = this.font.css['font-family'];
            const first = firstFace(value);
            if (!first || cssWideKeywords.has(first.toLowerCase())) return;
            const css = cssValue(value);
            this.recentFamilies = [css, ...this.recentFamilies.filter(entry => entry !== css)]
                .slice(0, Math.max(0, this.options.recentLimit));
        },

        updateWebFont() {
            const family = this.selectedFamily();
            if (family === this.loadingFamily && this.fontLoadState !== 'font-load-error') return;
            this.loadingFamily = family;
            const load = loadFamily(this.document, family);
            this.fontLoadState = load ? 'font-loading' : null;
            this.fontLoad = load;
            load?.then(ok => {
                if (this.destroyed || this.fontLoad !== load) return;
                this.fontLoadState = ok ? null : 'font-load-error';
                this.repaint();
            });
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
            if (name === 'preserveCss' && !this.options.selection?.length) {
                this.font = this.parseFont(this.getFont());
            }
            if (name === 'selection') {
                this.font = value?.length ? this.readSelection() :
                    this.parseFont(this.input ? this.element.value : this.inline ? '' : this.element);
                if (this.opened && !this.inline) {
                    this.restorePreview();
                    this.capturePreview();
                    this.committed = this.font.copy();
                    this.hostValue = this.input ? this.element.value : this.element.getAttribute('style');
                }
                this.updateWebFont();
            }
            if (name === 'favorites' || name === 'favoritesKey') this.favorites = this.readFavorites();
            if (name === 'localFonts' && !value) {
                this.localFamilies = [];
                this.localFontStatus = null;
                this.localFontRequest = null;
            }
            if (name === 'previewTarget' && this.opened && !this.inline) {
                this.restorePreview();
                this.capturePreview();
                if (!this.font.equals(this.committed)) this.updatePreview(this.committed);
            }
            if (name === 'preview') this.previewText = undefined;
            if (name === 'previewLayout') this.previewLayout = undefined;
            if (name === 'previewWidth') this.previewWidth = undefined;
            if (name === 'recentLimit') {
                this.recentFamilies = this.recentFamilies.slice(0, Math.max(0, value));
            }
            if (name === 'families') this.updateWebFont();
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
                for (const control of this.dialog.querySelectorAll('input, select, button, textarea')) {
                    control.disabled = disabled;
                }
            }
        },

        emit(name, event, extra) {
            const css = this.font.set ? this.font.copy().css : {};
            const detail = {style: this.getFont(), css, fontPicker: this, ...extra};
            if (this.adapter.trigger) return this.adapter.trigger(name, event, detail);
            const notification = new this.document.defaultView.CustomEvent('fontpicker' + name, {
                bubbles: true, detail
            });
            this.element.dispatchEvent(notification);
            this.options[name]?.call(this.element, notification, detail);
        },

        updateAlt(force = false) {
            if (!force && !this.options.altOnChange) return;
            const previewTargets = new Set(this.previewTargets());
            for (const target of this.targets()) {
                if (previewTargets.has(target)) continue;
                if (target.matches('input, textarea')) target.value = this.getFont();
                else applyFont(target, this.font.set ? this.font.css : {});
            }
        },

        change(font, event, write = true) {
            if (font.equals(this.font)) {
                if (write) this.writeHost(false);
                return;
            }
            const previous = this.font;
            const changedFamily = cssValue(previous.css['font-family']) !== cssValue(font.css['font-family']);
            this.font = font;
            if (changedFamily) {
                this.updateWebFont();
                if (this.inline || !this.opened) this.rememberFamily();
            }
            this.options.font = this.getFont();
            this.updatePreview(previous);
            if (write) this.writeHost(true);
            this.updateAlt(this.inline || !this.opened);
            this.repaint(event?.target);
            this.emit('select', event);
            this.emit('stop', event);
            if (this.inline || !this.opened) this.commitChanges(previous, event);
        },

        writeHost(notify) {
            if (this.options.selection?.length) return;
            if (this.input && this.element.value !== this.getFont()) {
                this.element.value = this.getFont();
                this.inputValue = this.element.value;
                if (notify) this.element.dispatchEvent(new this.document.defaultView.Event('change', {bubbles: true}));
            } else if (!this.input && !this.inline && !this.previewTargets().includes(this.element)) {
                if (this.font.authored !== undefined) {
                    if (this.font.authored) this.element.setAttribute('style', this.font.authored);
                    else this.element.removeAttribute('style');
                } else {
                    applyFont(this.element, this.font.set ? this.font.css : {});
                }
            }
        },

        changeCss(css, event) {
            if (this.font.authored !== undefined) {
                this.change(editAuthored(this.font, css, this.document), event);
                return;
            }
            const font = this.font.copy();
            for (const [name, value] of Object.entries(css)) {
                if (value) {
                    font.css[name] = value;
                } else {
                    delete font.css[name];
                    delete font.priorities[name];
                }
                font.mixed?.delete(name);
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
                trigger.addEventListener('click', event => {
                    toggle('button', event);
                    if (event.detail === 0) this.dialog?.querySelector('[role=combobox]')?.focus();
                }, {signal});
                this.element.after(trigger);
                this.trigger = trigger;
                this.adapter.decorate?.(trigger);
            }
            this.element.addEventListener('keydown', event => {
                if (event.key !== 'ArrowDown' || event.isComposing || event.ctrlKey || event.metaKey ||
                    event.shiftKey || (!event.altKey && (!this.opened || this.element.matches('textarea')))) return;
                this.open(event);
                const combo = this.dialog?.querySelector('[role=combobox]');
                if (combo && !combo.disabled) {
                    event.preventDefault();
                    combo.focus();
                }
            }, {signal});
            this.element.addEventListener('input', event => {
                if (this.input && !this.options.disabled && !this.options.selection?.length) {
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
            if (this.input && !this.options.selection?.length && this.element.value !== this.inputValue) {
                this.inputValue = this.element.value;
                this.font = this.parseFont(this.inputValue);
            }
            this.updateWebFont();
            this.previousFocus = this.document.activeElement;
            this.committed = this.font.copy();
            this.hostValue = this.input ? this.element.value : this.element.getAttribute('style');
            this.capturePreview();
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
                this.updateWebFont();
                this.options.font = this.getFont();
                if (this.input) {
                    const changed = this.element.value !== this.hostValue;
                    this.element.value = this.hostValue;
                    this.inputValue = this.hostValue;
                    if (changed) this.element.dispatchEvent(new this.document.defaultView.Event('change', {bubbles: true}));
                } else if (!this.previewStyles.has(this.element)) {
                    if (this.hostValue === null) this.element.removeAttribute('style');
                    else this.element.setAttribute('style', this.hostValue);
                }
                this.restorePreview();
            } else {
                this.writeHost(true);
                this.rememberFamily();
                this.previewStyles.clear();
            }
            this.updateAlt(true);
            if (!cancel) this.commitChanges(this.committed, event);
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
            this.restorePreview();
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
            if (!this.dialog || (!this.font.mixed && !this.options.selection?.length)) return;
            const groups = [
                ['font-family', '.ui-fontpicker-family-search'],
                ['font-size', '.ui-fontpicker-size-text, .ui-fontpicker-size-select'],
                ['font-weight font-style font-stretch', '.ui-fontpicker-style-text, .ui-fontpicker-style-select'],
                ...Object.entries(settingNames).map(([name, property]) =>
                    [property, '.ui-fontpicker-setting-' + name])
            ];
            for (const [names, selector] of groups) {
                const mixed = names.split(' ').some(name => this.font.mixed?.has(name));
                for (const control of this.dialog.querySelectorAll(selector)) {
                    if (control.type === 'checkbox') {
                        control.indeterminate = mixed;
                    } else if (control.tagName === 'SELECT') {
                        if (mixed && control !== active) control.selectedIndex = -1;
                    } else {
                        if (!control.dataset.placeholder) control.dataset.placeholder = control.placeholder || ' ';
                        control.placeholder = mixed ? this.translate('mixed') : control.dataset.placeholder.trimStart();
                        if (mixed && control !== active) control.value = '';
                    }
                }
            }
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
                const anchor = this.trigger || this.element;
                if (!this.adapter.position?.(dialog, this.options.position, anchor)) {
                    placePopup(dialog, {
                        of: anchor,
                        my: 'left top',
                        at: 'left bottom',
                        collision: 'fit flipfit'
                    });
                }
            };
            observePopupPosition(dialog, position, signal);
            document.addEventListener('pointerdown', event => {
                if (this.options.closeOnOutside && !this.options.modal &&
                    ![dialog, this.element, this.trigger, ...this.targets()].some(node => node?.contains(event.target))) {
                    this.close(this.options.revert, event);
                }
            }, {signal});
            document.addEventListener('keydown', event => {
                if (event.defaultPrevented || event.isComposing) return;
                if (event.key === 'Escape' && this.options.closeOnEscape) {
                    this.close(this.options.revert ?? true, event);
                    event.preventDefault();
                } else if (event.key === 'Enter' && this.options.okOnEnter &&
                    (dialog.contains(event.target) || event.target === this.element) && !event.target.matches('button, textarea, summary, select, [role=combobox]')) {
                    this.close(false, event);
                    event.preventDefault();
                } else if (event.key === 'Tab' && event.target === this.element && !this.options.modal) {
                    this.close(false, event);
                } else if (event.key === 'Tab' && this.options.modal) {
                    const controls = [...dialog.querySelectorAll('input, select, button, textarea, summary')]
                        .filter(control => !control.disabled && control.getClientRects().length);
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
        let previousChoices;
        select.addEventListener('change', event => update(select.value, event));
        text.addEventListener('input', event => update(text.value, event));
        text.addEventListener('change', event => {
            update(text.value, event);
            text.value = value();
        });
        return {select, repaint(active) {
            const items = typeof choices === 'function' ? choices() : choices;
            if (items !== previousChoices) {
                select.replaceChildren();
                for (const item of items) create(select, 'option', '', item).value = item;
                previousChoices = items;
            }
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

    let familyListId = 0;

    FontPicker.parts = {
        family: function (picker, parent) {
            const {families, nullable, collections} = picker.options;
            const configured = new Map(families.map(family => [family.name.toLowerCase(), family]));
            const canBrowse = picker.options.localFonts && typeof picker.document.defaultView.queryLocalFonts === 'function';
            const filters = create(parent, 'div', 'ui-fontpicker-family-filters');
            const collectionGroups = collections.map(collection => new Set(collection.families.map(name => name.toLowerCase())));
            const categories = [...new Set(families.map(family => family.category).filter(Boolean))].sort();
            const scripts = [...new Set(families.flatMap(family => family.scripts || []))].sort();

            function filterControl(name, items) {
                if (items.length < 2) return null;
                const label = create(filters, 'label', '', picker.translate('family-' + name));
                const select = create(label, 'select', 'ui-fontpicker-family-' + name);
                for (const [value, text] of items) create(select, 'option', '', text).value = value;
                select.addEventListener('change', () => showResults());
                return select;
            }

            const collection = filterControl('collection', [
                ['', picker.translate('all-families')], ['favorites', picker.translate('favorites')],
                ...(canBrowse ? [['installed', picker.translate('installed-fonts')]] : []),
                ...collections.map(({name}, index) => [String(index), name])
            ]);
            const category = filterControl('category', [
                ['', picker.translate('all-categories')], ...categories.map(name => [name, name])
            ]);
            const script = filterControl('script', [
                ['', picker.translate('all-scripts')], ...scripts.map(name => [name, name])
            ]);
            const label = create(parent, 'label', '', picker.translate('family'));
            const input = create(label, 'input', 'ui-fontpicker-family-search');
            input.type = 'text';
            input.autocomplete = 'off';
            input.spellcheck = false;
            input.placeholder = picker.translate('search-families');
            input.setAttribute('role', 'combobox');
            input.setAttribute('aria-autocomplete', 'list');
            input.setAttribute('aria-expanded', 'false');
            const list = create(parent, 'ul', 'ui-fontpicker-family-list');
            list.id = 'ui-fontpicker-family-list-' + ++familyListId;
            list.setAttribute('role', 'listbox');
            list.setAttribute('aria-label', picker.translate('family'));
            list.hidden = true;
            input.setAttribute('aria-controls', list.id);

            const status = create(parent, 'div', 'ui-fontpicker-font-status');
            status.setAttribute('role', 'status');
            const favorite = button(parent, 'ui-fontpicker-favorite', picker.translate('favorite-font'), () => {
                const family = picker.selectedFamily();
                if (family) picker.toggleFavorite(family);
            });
            const local = canBrowse
                ? button(parent, 'ui-fontpicker-local-fonts', picker.translate('browse-local-fonts'), async () => {
                    if (!await picker.browseLocalFonts() || !parent.isConnected || picker.options.disabled) return;
                    collection.value = 'installed';
                    if (category) category.value = '';
                    if (script) script.value = '';
                    query = '';
                    editing = false;
                    input.value = currentFamily();
                    input.focus();
                    showResults();
                }) : null;
            const recentLabel = create(parent, 'label', '', picker.translate('recent-families'));
            const recent = create(recentLabel, 'select', 'ui-fontpicker-recent');
            recent.addEventListener('change', event => {
                if (recent.value) choose(recent.value, event);
                recent.value = '';
            });
            let previousRecent;
            let query = '';
            let results = [];
            let active = -1;
            let editing = false;

            function currentFamily() {
                return picker.selectedFamily()?.name || cssValue(picker.font.css['font-family']) || '';
            }

            function setStatus() {
                const message = picker.fontLoadState || picker.localFontStatus ||
                    (!list.hidden && !results.length && 'no-families');
                const text = message ? picker.translate(message) : '';
                if (status.textContent !== text) status.textContent = text;
            }

            function hideResults() {
                list.hidden = true;
                active = -1;
                editing = false;
                query = '';
                input.value = currentFamily();
                input.setAttribute('aria-expanded', 'false');
                input.removeAttribute('aria-activedescendant');
                setStatus();
            }

            const rowHeight = 28;
            const visibleRows = 6;
            const overscan = 3;
            let firstRendered = -1;
            let selected;
            let loadedFaces;

            function renderResults(force = false) {
                const virtual = results.length > 100;
                const first = virtual ? Math.max(0, Math.floor(list.scrollTop / rowHeight) - overscan) : 0;
                if (!force && first === firstRendered) return;
                firstRendered = first;
                const viewportRows = Math.max(visibleRows, Math.ceil(list.clientHeight / rowHeight));
                const last = virtual ? Math.min(results.length, first + viewportRows + overscan * 2) : results.length;
                const scrollTop = list.scrollTop;
                list.replaceChildren();
                function spacer(height) {
                    if (!height) return;
                    const space = create(list, 'li', 'ui-fontpicker-list-space');
                    space.setAttribute('role', 'presentation');
                    space.setAttribute('aria-hidden', 'true');
                    space.style.height = height + 'px';
                }
                spacer(first * rowHeight);
                for (let index = first; index < last; index++) {
                    const family = results[index];
                    const option = create(list, 'li', '', family.name || picker.translate('default-family'));
                    option.id = list.id + '-' + index;
                    option.dataset.index = index;
                    option.setAttribute('role', 'option');
                    option.setAttribute('aria-setsize', results.length);
                    option.setAttribute('aria-posinset', index + 1);
                    option.setAttribute('aria-selected', String(family === selected ||
                        (!family.name && !picker.font.css['font-family'])));
                    if (virtual) option.style.height = rowHeight + 'px';
                    const faces = familyFaces(family);
                    if (family.name && (!family.webFonts?.length || loadedFaces.has(faces[0].toLowerCase()))) {
                        option.style.fontFamily = cssValue(faces);
                    }
                }
                spacer((results.length - last) * rowHeight);
                list.scrollTop = scrollTop;
                reflectActive();
            }

            function activeOption() {
                return picker.document.getElementById(list.id + '-' + active);
            }

            function reflectActive() {
                const option = activeOption();
                if (option) {
                    option.classList.add('ui-fontpicker-active');
                    input.setAttribute('aria-activedescendant', option.id);
                } else {
                    input.removeAttribute('aria-activedescendant');
                }
            }

            function markActive(index, scroll = false) {
                activeOption()?.classList.remove('ui-fontpicker-active');
                active = index;
                if (scroll && results.length > 100) {
                    const top = index * rowHeight;
                    if (top < list.scrollTop) list.scrollTop = top;
                    else if (top + rowHeight > list.scrollTop + list.clientHeight) {
                        list.scrollTop = top + rowHeight - list.clientHeight;
                    }
                    renderResults();
                } else if (scroll) {
                    activeOption()?.scrollIntoView({block: 'nearest'});
                }
                reflectActive();
            }

            function showResults() {
                const previous = results[active]?.name;
                const group = collectionGroups[collection.value];
                const search = query.trim().toLowerCase();
                selected = picker.selectedFamily();
                const installed = picker.localFamilies.filter(family => !configured.has(family.name.toLowerCase()));
                const effectiveCatalog = collection.value === 'installed' ? installed : [...families, ...installed];
                results = effectiveCatalog.filter(family => {
                    const name = family.name.toLowerCase();
                    return (!search || [family.name, ...familyFaces(family)].some(face => face.toLowerCase().includes(search))) &&
                        (!category?.value || category.value === family.category) &&
                        (!script?.value || family.scripts?.includes(script.value)) &&
                        (!group || group.has(name)) &&
                        (collection.value !== 'favorites' || picker.favorites.has(name));
                });
                if (nullable && !search && !category?.value && !script?.value && !collection.value) {
                    results.unshift({name: ''});
                }
                loadedFaces = new Set(Array.from(picker.document.fonts || [])
                    .filter(face => face.status === 'loaded').map(face => firstFace(face.family).toLowerCase()));
                active = results.findIndex(family => family.name === previous);
                list.hidden = false;
                list.classList.toggle('ui-fontpicker-virtual-list', results.length > 100);
                renderResults(true);
                input.setAttribute('aria-expanded', 'true');
                setStatus();
            }

            function choose(text, event, family) {
                const name = text.trim();
                if (!name && !nullable) return;
                family ??= configured.get(name.toLowerCase()) ||
                    picker.localFamilies.find(item => item.name.toLowerCase() === name.toLowerCase());
                const value = new Font({'font-family': family?.name ? familyFaces(family) : name},
                    picker.document).css['font-family'];
                if (name && !value) return;
                const css = {'font-family': value};
                if (firstFace(value).toLowerCase() !== firstFace(picker.font.css['font-family']).toLowerCase()) {
                    css['font-variation-settings'] = null;
                    css['font-feature-settings'] = null;
                }
                hideResults();
                picker.changeCss(css, event);
                input.value = currentFamily();
            }

            input.addEventListener('focus', () => {
                input.select();
                showResults();
            });
            input.addEventListener('click', () => {
                if (list.hidden) showResults();
            });
            input.addEventListener('input', () => {
                editing = true;
                query = input.value;
                list.scrollTop = 0;
                showResults();
                markActive(-1);
            });
            input.addEventListener('blur', hideResults);
            input.addEventListener('keydown', event => {
                if (event.isComposing || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
                if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                    if (list.hidden) showResults();
                    if (results.length) {
                        const next = event.key === 'ArrowDown' ? Math.min(active + 1, results.length - 1) :
                            active < 0 ? results.length - 1 : Math.max(active - 1, 0);
                        markActive(next, true);
                    }
                } else if (event.key === 'PageDown' || event.key === 'PageUp') {
                    if (list.hidden) showResults();
                    if (results.length) {
                        const step = event.key === 'PageDown' ? visibleRows : -visibleRows;
                        markActive(Math.max(0, Math.min(results.length - 1, active + step)), true);
                    }
                } else if (event.key === 'Escape' && !list.hidden) {
                    hideResults();
                } else if (event.key === 'Enter' && !list.hidden) {
                    const result = results[active];
                    if (result) choose(result.name, event, result);
                    else if (editing) choose(input.value, event);
                    else hideResults();
                } else {
                    return;
                }
                event.preventDefault();
            });
            list.addEventListener('scroll', () => {
                if (!list.hidden && results.length > 100) {
                    renderResults();
                    if (!activeOption()) active = -1;
                }
            });
            list.addEventListener('mousedown', event => {
                if (event.button === 0) event.preventDefault();
            });
            list.addEventListener('click', event => {
                const option = event.target.closest('[role=option]');
                if (option && !picker.options.disabled) {
                    const result = results[Number(option.dataset.index)];
                    choose(result.name, event, result);
                }
            });

            return {repaint() {
                if (!editing) input.value = currentFamily();
                if (!list.hidden) showResults();
                else setStatus();
                const family = picker.selectedFamily();
                favorite.hidden = !family;
                favorite.setAttribute('aria-pressed', String(Boolean(family &&
                    picker.favorites.has(family.name.toLowerCase()))));
                if (local) {
                    const installed = collection.querySelector('option[value=installed]');
                    installed.disabled = !picker.localFamilies.length;
                    local.setAttribute('aria-busy', String(picker.localFontStatus === 'local-loading'));
                }
                if (picker.recentFamilies !== previousRecent) {
                    previousRecent = picker.recentFamilies;
                    recentLabel.hidden = !previousRecent.length;
                    recent.replaceChildren();
                    create(recent, 'option', '', '—').value = '';
                    for (const css of previousRecent) {
                        create(recent, 'option', '', firstFace(css)).value = css;
                    }
                }
            }};
        },

        style: function (picker, parent) {
            const styles = () => picker.selectedFamily()?.styles ?? picker.options.styles;
            const names = new WeakMap();
            return choice(picker, parent, 'style', () => {
                const list = styles();
                if (!names.has(list)) names.set(list, list.map(style => style.name));
                return names.get(list);
            }, (text, event) => {
                const style = styles().find(item => item.name.toLowerCase() === text.trim().toLowerCase());
                if (style) picker.changeCss({
                    'font-weight': style.weight ?? 'normal',
                    'font-style': style.style ?? 'normal',
                    'font-stretch': style.stretch
                }, event);
            }, () => {
                const weight = picker.font.css['font-weight'] || 'normal';
                const style = picker.font.css['font-style'] || 'normal';
                const stretch = picker.font.css['font-stretch'] || 'normal';
                return styles().find(item => String(item.weight ?? 'normal') === String(weight) &&
                    (item.style ?? 'normal') === style && (item.stretch ?? 'normal') === stretch)?.name ||
                    [weight, style, stretch].filter(value => value !== 'normal').join(' ');
            });
        },

        axes: function (picker, parent) {
            const fieldset = create(parent, 'fieldset', 'ui-fontpicker-settings');
            create(fieldset, 'legend', '', picker.translate('font-axes'));
            const fields = create(fieldset, 'div', 'ui-fontpicker-axis-fields');
            let previousFamily;
            let controls = [];
            function settings() {
                const value = picker.font.css['font-variation-settings'] || '';
                return new Map(Array.from(value.matchAll(/"([^"]{4})"\s+(-?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)/gi),
                    ([, tag, number]) => [tag, number]));
            }
            return {repaint(active) {
                const family = picker.selectedFamily();
                if (family !== previousFamily) {
                    previousFamily = family;
                    fields.replaceChildren();
                    const definitions = Object.entries(family?.axes || {}).filter(([tag, axis]) =>
                        /^[\x20-\x21\x23-\x26\x28-\x5b\x5d-\x7e]{4}$/.test(tag) &&
                        Number.isFinite(axis.min) && Number.isFinite(axis.max) && axis.min <= axis.max);
                    controls = definitions.map(([tag, axis]) => {
                        const label = create(fields, 'label', '', axis.label || tag);
                        const input = create(label, 'input', 'ui-fontpicker-axis');
                        input.type = 'number';
                        input.min = axis.min;
                        input.max = axis.max;
                        input.step = 'any';
                        if (Number.isFinite(axis.default)) input.placeholder = axis.default;
                        input.disabled = picker.options.disabled;
                        input.addEventListener('change', event => {
                            if (!input.validity.valid) {
                                input.value = settings().get(tag) || '';
                                return;
                            }
                            const values = settings();
                            if (input.value) values.set(tag, input.value);
                            else values.delete(tag);
                            const css = Array.from(values, ([name, number]) =>
                                JSON.stringify(name) + ' ' + number).join(', ');
                            picker.changeCss({'font-variation-settings': css}, event);
                        });
                        return [tag, input];
                    });
                }
                parent.hidden = !controls.length;
                const values = settings();
                for (const [tag, input] of controls) {
                    if (active !== input) input.value = values.get(tag) || '';
                }
            }};
        },

        features: function (picker, parent) {
            const fieldset = create(parent, 'fieldset', 'ui-fontpicker-settings');
            create(fieldset, 'legend', '', picker.translate('font-features'));
            const fields = create(fieldset, 'div', 'ui-fontpicker-axis-fields');
            let previousFamily;
            let controls = [];
            const property = 'font-feature-settings';

            function settings() {
                const css = picker.font.css[property] || '';
                return new Map(Array.from(css.matchAll(/("(?:[^"\\]|\\.)+")(?:\s+(off|on|\d+))?/g),
                    ([, tag, value]) => [tag, value === 'off' ? '0' : value === 'on' || !value ? '1' : value]));
            }

            return {repaint() {
                const family = picker.selectedFamily();
                if (family !== previousFamily) {
                    previousFamily = family;
                    fields.replaceChildren();
                    controls = (family?.features || []).filter(({tag}) => /^[a-z0-9 ]{4}$/i.test(tag))
                        .map(({tag, label}) => {
                            const wrapper = create(fields, 'label', '', label || tag);
                            const select = create(wrapper, 'select', 'ui-fontpicker-font-feature');
                            for (const [value, name] of [['', 'default'], ['1', 'on'], ['0', 'off']]) {
                                create(select, 'option', '', picker.translate('feature-' + name)).value = value;
                            }
                            select.disabled = picker.options.disabled;
                            const name = JSON.stringify(tag);
                            select.addEventListener('change', event => {
                                const values = settings();
                                if (select.value) values.set(name, select.value);
                                else values.delete(name);
                                const css = Array.from(values, ([feature, value]) => feature + ' ' + value).join(', ');
                                const font = new Font({[property]: css}, picker.document);
                                picker.changeCss({[property]: font.css[property]}, event);
                            });
                            return [name, select];
                        });
                }
                parent.hidden = !controls.length;
                const values = settings();
                for (const [tag, select] of controls) {
                    const value = values.get(tag) || '';
                    if (select.options.length > 3) select.remove(3);
                    if (value && value !== '0' && value !== '1') {
                        create(select, 'option', '', value).value = value;
                    }
                    select.value = value;
                }
            }};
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
                            if (name === 'small-caps') {
                                value = input.checked ? name : 'normal';
                            } else {
                                const decoration = picker.document.createElement('span').style;
                                decoration.setProperty(property, picker.font.css[property] || 'none');
                                const lines = new Set(decoration.textDecorationLine.split(/\s+/)
                                    .filter(word => ['underline', 'overline', 'line-through', 'blink'].includes(word)));
                                if (input.checked) lines.add(name);
                                else lines.delete(name);
                                decoration.textDecorationLine = [...lines].join(' ') || 'none';
                                value = decoration.getPropertyValue(property) || decoration.textDecorationLine;
                            }
                        } else {
                            if (/^-?\d*\.?\d+$/.test(value) && name !== 'color') {
                                value += name === 'line-height' ? '%' : 'px';
                            }
                            const font = new Font({[property]: value}, picker.document);
                            if (value && !font.css[property]) {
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
            const text = () => picker.previewText ?? picker.options.preview ?? picker.translate('preview');
            const controls = create(parent, 'div', 'ui-fontpicker-preview-controls');
            const layoutLabel = create(controls, 'label', '', picker.translate('preview-layout'));
            const layout = create(layoutLabel, 'select', 'ui-fontpicker-preview-layout');
            for (const name of ['sample', 'paragraph', 'heading']) {
                create(layout, 'option', '', picker.translate('preview-' + name)).value = name;
            }
            layout.value = picker.previewLayout || picker.options.previewLayout;
            if (!layout.value) layout.value = 'sample';
            const widthLabel = create(controls, 'label', '', picker.translate('preview-width'));
            const width = create(widthLabel, 'input', 'ui-fontpicker-preview-width');
            width.type = 'number';
            width.min = 80;
            width.max = 1600;
            const configuredWidth = Math.max(80, Math.min(1600, Number(picker.options.previewWidth) || 320));
            width.value = picker.previewWidth ?? configuredWidth;

            const outer = create(parent, 'div', 'ui-fontpicker-preview-outer');
            const sample = create(outer, 'div', 'ui-fontpicker-preview-text', text());
            if (picker.options.editablePreview) {
                const label = create(parent, 'label', '', picker.translate('preview-text'));
                const editor = create(label, 'textarea', 'ui-fontpicker-preview-input');
                parent.insertBefore(label, outer);
                editor.rows = 2;
                editor.value = text();
                editor.addEventListener('input', () => {
                    picker.previewText = editor.value;
                    sample.textContent = editor.value;
                });
            }

            function updateLayout() {
                outer.dataset.layout = layout.value;
                widthLabel.hidden = layout.value === 'sample';
                outer.style.setProperty('--fontpicker-preview-width', width.value + 'px');
            }

            layout.addEventListener('change', () => {
                picker.previewLayout = layout.value;
                updateLayout();
            });
            width.addEventListener('change', () => {
                if (!width.value || !width.validity.valid) {
                    width.value = picker.previewWidth ?? configuredWidth;
                }
                picker.previewWidth = Number(width.value);
                updateLayout();
            });
            updateLayout();
            return {repaint() {
                applyFont(sample, picker.font.set ? picker.font.css : {});
            }};
        },

        css: function (picker, parent) {
            const {presets, nullable} = picker.options;
            if (presets.length) {
                const label = create(parent, 'label', '', picker.translate('presets'));
                const select = create(label, 'select', 'ui-fontpicker-presets');
                create(select, 'option', '', '—').value = '';
                for (const [index, preset] of presets.entries()) {
                    create(select, 'option', '', preset.name).value = index;
                }
                select.addEventListener('change', event => {
                    if (select.value !== '') picker.change(picker.parseFont(presets[select.value].css), event);
                    select.value = '';
                });
            }
            const details = create(parent, 'details', 'ui-fontpicker-css');
            create(details, 'summary', '', picker.translate('font-css'));
            const editor = create(details, 'textarea', 'ui-fontpicker-css-input');
            editor.setAttribute('aria-label', picker.translate('font-css'));
            editor.rows = 4;
            editor.spellcheck = false;
            const status = create(details, 'div', 'ui-fontpicker-css-status');
            status.setAttribute('role', 'status');
            button(details, 'ui-fontpicker-css-apply', picker.translate('apply-css'), event => {
                const font = picker.parseFont(editor.value);
                const raw = picker.document.createElement('span').style;
                if (font.authored !== undefined) raw.cssText = editor.value;
                const valid = font.authored === undefined ? font.set : raw.length > 0;
                if (!valid && (editor.value.trim() || !nullable)) {
                    status.textContent = picker.translate('invalid-css');
                    return;
                }
                picker.change(font, event);
                editor.value = font.getCss();
                status.textContent = '';
            });
            if (nullable) {
                button(details, 'ui-fontpicker-css-reset', picker.translate('reset-font'), event => {
                    const raw = picker.font.authored;
                    const css = raw === undefined ? '' : withoutDeclarations(raw, new Set([...previewProperties, 'font', 'text-decoration']));
                    picker.change(picker.parseFont(css), event);
                    editor.value = picker.getFont();
                    status.textContent = '';
                });
            }
            editor.addEventListener('input', () => { status.textContent = ''; });
            let previous;
            return {repaint() {
                const css = picker.getFont();
                if (css === previous) return;
                previous = css;
                editor.value = css;
                status.textContent = '';
            }};
        }
    };

    return FontPicker;
}));
