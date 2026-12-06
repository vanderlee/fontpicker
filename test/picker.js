QUnit.module('picker');

function fire(element, type) {
    element.dispatchEvent(new Event(type, {bubbles: true}));
}

function press(element, key, options) {
    element.dispatchEvent(new KeyboardEvent('keydown', {key, bubbles: true, cancelable: true, ...options}));
}

function chooseFamily(picker, name) {
    const combo = picker.dialog.querySelector('[role=combobox]');
    combo.focus();
    combo.value = name;
    fire(combo, 'input');
    const option = [...picker.dialog.querySelectorAll('[role=option]')].find(item => item.textContent === name);
    if (option) option.click();
    else press(combo, 'Enter');
    return combo;
}

QUnit.test('standalone popup edits, restores and commits font CSS', assert => {
    const fixture = document.querySelector('#qunit-fixture');
    fixture.innerHTML = '<input id="host" value="font-size: 18px"><input id="alt">';
    const host = fixture.querySelector('#host');
    const alt = fixture.querySelector('#alt');
    const events = [];
    for (const name of ['open', 'select', 'cancel', 'ok', 'close']) {
        host.addEventListener('fontpicker' + name, () => events.push(name));
    }
    const picker = new FontPicker(host, {altField: alt, altOnChange: false, showOn: 'button', showNoneButton: true});
    picker.open();
    const size = picker.dialog.querySelector('.ui-fontpicker-size-text');
    size.value = '21.5';
    fire(size, 'input');
    assert.equal(picker.getFont(), 'font-size:21.5px');
    assert.equal(alt.value, '');
    picker.dialog.querySelector('.ui-fontpicker-cancel').click();
    assert.equal(host.value, 'font-size: 18px');
    assert.equal(picker.getFont(), 'font-size:18px');
    assert.equal(alt.value, 'font-size:18px', 'Cancel writes the restored font into deferred output');

    picker.open();
    picker.dialog.querySelector('.ui-fontpicker-special-none').click();
    picker.dialog.querySelector('.ui-fontpicker-ok').click();
    assert.equal(host.value, '');
    assert.equal(alt.value, '');
    assert.deepEqual(events, ['open', 'select', 'cancel', 'close', 'open', 'select', 'ok', 'close']);
    picker.destroy();
    assert.notOk(fixture.querySelector('.ui-fontpicker-trigger'));
    picker.open();
    assert.notOk(picker.dialog);
});

QUnit.test('inline controls refresh after setFont and disabled state covers all inputs', assert => {
    const host = document.querySelector('#qunit-fixture');
    const picker = new FontPicker(host, {inline: true, regional: 'unknown'});
    picker.setFont('font-family:Georgia;font-size:1.5rem;color:blue;text-decoration:underline');
    const view = picker.dialog;
    assert.equal(view.querySelector('[role=combobox]').value, 'Georgia');
    assert.equal(view.querySelector('.ui-fontpicker-size-text').value, '1.5rem');
    assert.equal(view.querySelector('.ui-fontpicker-setting-color').value, 'rgb(0, 0, 255)');
    assert.ok(view.querySelector('.ui-fontpicker-setting-underline').checked);
    const overline = view.querySelector('.ui-fontpicker-setting-overline');
    overline.click();
    assert.ok(picker.getFont().includes('text-decoration:underline overline'));
    picker.disable();
    assert.ok([...view.querySelectorAll('input, select')].every(control => control.disabled));
    picker.enable();
    assert.notOk(overline.disabled);
    picker.setFont('font-size:17px');
    assert.notOk(overline.checked);
    assert.equal(view.querySelector('.ui-fontpicker-setting-color').value, '');
    picker.destroy();
});

QUnit.test('font copies and replacement leave the original values intact', assert => {
    const font = new FontPicker.Font('font-size:12px');
    const copy = font.copy();
    copy.css['font-size'] = '24px';
    assert.equal(font.getCss(), 'font-size:12px');
    copy.setCss('font-weight:bold');
    assert.equal(copy.getCss(), 'font-weight:bold');
});

QUnit.test('jQuery UI widget exposes callbacks, option updates and clean reinitialization', assert => {
    const host = $('<input value="font-size:12px">').appendTo('#qunit-fixture');
    let opens = 0;
    let external = 0;
    host.on('click.external', () => external++);
    host.fontpicker({
        showOn: 'button',
        open(event, detail) {
            opens++;
            assert.equal(event.type, 'fontpickeropen');
            assert.strictEqual(detail.fontPicker, host.fontpicker('instance'));
        }
    });
    host.fontpicker('open');
    host.fontpicker('setFont', 'font-size:20px');
    assert.equal(host.fontpicker('getFont'), 'font-size:20px');
    host.fontpicker('close', true);
    assert.equal(host.val(), 'font-size:12px');
    host.fontpicker('option', 'disabled', true);
    host.fontpicker('open');
    assert.equal(opens, 1);
    host.fontpicker('destroy');
    host.trigger('click');
    assert.equal(external, 1);
    host.fontpicker({showOn: 'button'});
    assert.equal(host.parent().find('.ui-fontpicker-trigger').length, 1);
    host.fontpicker('destroy');
});

QUnit.test('Escape reverts a popup edit and restores focus', assert => {
    const fixture = document.querySelector('#qunit-fixture');
    fixture.innerHTML = '<input value="font-size: 16px">';
    const host = fixture.querySelector('input');
    const picker = new FontPicker(host);
    host.focus();
    const size = picker.dialog.querySelector('.ui-fontpicker-size-text');
    size.focus();
    size.value = '32';
    fire(size, 'input');
    size.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true}));
    assert.equal(host.value, 'font-size: 16px');
    assert.strictEqual(document.activeElement, host);
    assert.notOk(picker.dialog);
    picker.destroy();
});

QUnit.test('font CSS editor preserves explicit resets and unitless line height on reopen', assert => {
    const fixture = document.querySelector('#qunit-fixture');
    fixture.innerHTML = '<input>';
    const host = fixture.querySelector('input');
    const picker = new FontPicker(host);
    picker.open();
    const css = 'color:inherit;font-style:normal;font-weight:normal;line-height:1.4;text-decoration:none';
    const editor = picker.dialog.querySelector('.ui-fontpicker-css-input');
    editor.value = css;
    picker.dialog.querySelector('.ui-fontpicker-css-apply').click();
    assert.equal(picker.getFont(), css);
    picker.close();
    picker.open();
    assert.equal(picker.dialog.querySelector('.ui-fontpicker-css-input').value, css);
    const details = picker.dialog.querySelector('.ui-fontpicker-css');
    const field = details.querySelector('textarea');
    field.value = 'background: red';
    details.querySelector('.ui-fontpicker-css-apply').click();
    assert.equal(picker.getFont(), css, 'unsupported declarations do not clear existing CSS');
    assert.ok(details.querySelector('[role="status"]').textContent);
    details.querySelector('.ui-fontpicker-css-reset').click();
    assert.equal(picker.getFont(), '');
    assert.equal(field.value, '');
    picker.destroy();
});

QUnit.test('font search and recent families respect popup commit and cancel', assert => {
    const fixture = document.querySelector('#qunit-fixture');
    fixture.innerHTML = '<input>';
    const picker = new FontPicker(fixture.querySelector('input'), {recentLimit: 1});
    picker.open();
    const search = picker.dialog.querySelector('.ui-fontpicker-family-search');
    const families = picker.dialog.querySelector('[role=listbox]');
    search.value = 'times';
    fire(search, 'input');
    assert.deepEqual([...families.children].map(option => option.textContent), ['Times New Roman']);
    assert.equal(picker.getFont(), '', 'filtering leaves the font unchanged');
    press(search, 'ArrowDown');
    press(search, 'Enter');
    assert.ok(picker.getFont().includes('Times New Roman'));
    picker.close();
    picker.open();
    assert.equal(picker.dialog.querySelector('.ui-fontpicker-recent option:last-child').textContent, 'Times New Roman');
    chooseFamily(picker, 'Verdana');
    picker.close(true);
    picker.open();
    assert.equal(picker.dialog.querySelector('.ui-fontpicker-recent option:last-child').textContent, 'Times New Roman');
    picker.destroy();
});

QUnit.test('presets, family styles, axes and preview share the widget state', assert => {
    const host = $('<div>').appendTo('#qunit-fixture');
    host.fontpicker({
        families: [{
            name: 'Variable',
            faces: ['Variable Sample', 'serif'],
            styles: [{name: 'Medium', weight: '500'}],
            axes: {wght: {min: 100, max: 900, default: 400}, opsz: {min: 8, max: 72, default: 16}}
        }, {name: 'Georgia'}],
        presets: [{name: 'Headline', css: 'font-family:"Variable Sample";font-size:30px;font-weight:500'}]
    });
    const picker = host.fontpicker('instance').picker;
    const preset = picker.dialog.querySelector('.ui-fontpicker-presets');
    preset.value = '0';
    fire(preset, 'change');
    assert.equal(picker.dialog.querySelector('.ui-fontpicker-style-select').value, 'Medium');
    const [weight, opticalSize] = picker.dialog.querySelectorAll('.ui-fontpicker-axis');
    assert.equal(weight.placeholder, '400');
    weight.value = '550';
    fire(weight, 'change');
    opticalSize.value = '30';
    fire(opticalSize, 'change');
    assert.ok(host.fontpicker('getFont').includes('font-variation-settings:"wght" 550, "opsz" 30'));
    weight.value = '950';
    fire(weight, 'change');
    assert.equal(weight.value, '550', 'out-of-range input restores the applied value');
    const editor = picker.dialog.querySelector('.ui-fontpicker-preview-input');
    const sample = picker.dialog.querySelector('.ui-fontpicker-preview-text');
    editor.value = 'Été — مرحبًا';
    fire(editor, 'input');
    assert.equal(sample.textContent, editor.value);
    assert.ok(!host.fontpicker('getFont').includes(editor.value), 'preview text never enters the CSS output');
    chooseFamily(picker, 'Georgia');
    assert.ok(!host.fontpicker('getFont').includes('font-variation-settings'));
    assert.ok(picker.dialog.querySelector('.ui-fontpicker-axes-container').hidden);
    host.fontpicker('destroy');
});

QUnit.test('a web font load failure leaves the selected CSS and fallback usable', async assert => {
    const host = document.createElement('div');
    document.querySelector('#qunit-fixture').append(host);
    const picker = new FontPicker(host, {
        families: [{
            name: 'Missing Font',
            faces: ['Missing Font', 'serif'],
            webFonts: [{source: 'invalid'}]
        }],
        font: 'font-family:"Missing Font", serif'
    });
    await picker.fontLoad;
    assert.equal(picker.fontLoadState, 'font-load-error');
    assert.ok(picker.getFont().endsWith('serif'));
    assert.ok(picker.dialog.querySelector('.ui-fontpicker-font-status').textContent);
    picker.destroy();
});

QUnit.test('family combobox applies only confirmed choices and gives the list first use of Escape', assert => {
    const host = document.createElement('input');
    document.querySelector('#qunit-fixture').append(host);
    const picker = new FontPicker(host, {okOnEnter: true});
    host.focus();
    press(host, 'ArrowDown', {altKey: true});
    const combo = picker.dialog.querySelector('[role=combobox]');
    assert.strictEqual(document.activeElement, combo);
    assert.equal(combo.getAttribute('aria-expanded'), 'true');
    combo.value = 'Geor';
    fire(combo, 'input');
    press(combo, 'ArrowDown');
    const active = document.getElementById(combo.getAttribute('aria-activedescendant'));
    assert.equal(active.textContent, 'Georgia');
    assert.equal(picker.getFont(), '');
    press(combo, 'Enter');
    assert.ok(picker.getFont().includes('Georgia'));
    assert.ok(picker.opened, 'Enter commits the family inside the popup');
    assert.equal(combo.getAttribute('aria-expanded'), 'false');
    press(combo, 'ArrowDown');
    press(combo, 'Escape');
    assert.ok(picker.opened, 'first Escape closes the list');
    assert.notOk(combo.hasAttribute('aria-activedescendant'));
    press(combo, 'Escape');
    assert.notOk(picker.opened, 'second Escape cancels the popup');
    assert.equal(host.value, '');
    picker.destroy();
});

QUnit.test('catalog filters combine and use declared coverage', assert => {
    const host = document.createElement('div');
    document.querySelector('#qunit-fixture').append(host);
    const picker = new FontPicker(host, {
        families: [
            {name: 'North', category: 'serif', scripts: ['Latin', 'Cyrillic']},
            {name: 'South', category: 'sans-serif', scripts: ['Latin']},
            {name: 'East', category: 'serif', faces: ['East', 'North', 'serif']}
        ],
        collections: [{name: 'Brand', families: ['North', 'East']}],
        favorites: ['South']
    });
    const collection = picker.dialog.querySelector('.ui-fontpicker-family-collection');
    const script = picker.dialog.querySelector('.ui-fontpicker-family-script');
    const category = picker.dialog.querySelector('.ui-fontpicker-family-category');
    const names = () => [...picker.dialog.querySelectorAll('[role=option]')].map(option => option.textContent);
    collection.value = '0';
    fire(collection, 'change');
    assert.deepEqual(names(), ['North', 'East']);
    script.value = 'Cyrillic';
    fire(script, 'change');
    assert.deepEqual(names(), ['North'], 'an available fallback does not imply script coverage');
    category.value = 'sans-serif';
    fire(category, 'change');
    assert.deepEqual(names(), []);
    category.value = '';
    fire(category, 'change');
    script.value = '';
    fire(script, 'change');
    chooseFamily(picker, 'North');
    const favorite = picker.dialog.querySelector('.ui-fontpicker-favorite');
    favorite.click();
    assert.equal(favorite.getAttribute('aria-pressed'), 'true');
    collection.value = 'favorites';
    fire(collection, 'change');
    assert.deepEqual(names(), ['North', 'South']);
    favorite.click();
    assert.deepEqual(names(), ['South']);
    picker.destroy();
});

QUnit.test('target preview restores font styles and keeps unrelated changes on cancel', assert => {
    const fixture = document.querySelector('#qunit-fixture');
    fixture.innerHTML = '<input><p style="font-weight: 700 !important; color: red; display: block">Preview</p>';
    const target = fixture.querySelector('p');
    const host = $(fixture.querySelector('input'));
    host.fontpicker({previewTarget: target, altField: target});
    host.fontpicker('open');
    host.fontpicker('setFont', 'font-weight:normal;font-size:30px');
    assert.equal(target.style.fontWeight, 'normal');
    assert.equal(target.style.fontSize, '30px');
    assert.equal(target.style.color, 'red');
    target.style.padding = '4px';
    host.fontpicker('close', true);
    assert.equal(target.style.fontWeight, '700');
    assert.equal(target.style.getPropertyPriority('font-weight'), 'important');
    assert.equal(target.style.fontSize, '');
    assert.equal(target.style.padding, '4px');
    host.fontpicker('open');
    host.fontpicker('setFont', 'font-family:Georgia;font-size:28px');
    host.fontpicker('close');
    assert.equal(target.style.fontFamily, 'Georgia');
    assert.equal(target.style.fontSize, '28px');
    host.fontpicker('open');
    host.fontpicker('setFont', 'font-size:12px');
    host.fontpicker('destroy');
    assert.equal(target.style.fontSize, '28px');
    assert.equal(target.style.fontFamily, 'Georgia');
});

QUnit.test('OpenType controls respect family metadata and preserve existing feature values', assert => {
    const host = document.createElement('div');
    document.querySelector('#qunit-fixture').append(host);
    const picker = new FontPicker(host, {
        font: 'font-family:Typeset;font-feature-settings:"salt" 2',
        families: [{name: 'Typeset', features: [{tag: 'tnum', label: 'Tabular figures'}, {tag: 'liga'}]}, {name: 'Other'}]
    });
    const [figures, ligatures] = picker.dialog.querySelectorAll('.ui-fontpicker-font-feature');
    assert.equal(figures.parentElement.textContent.startsWith('Tabular figures'), true);
    figures.value = '1';
    fire(figures, 'change');
    ligatures.value = '0';
    fire(ligatures, 'change');
    assert.ok(picker.getFont().includes('"salt" 2'));
    assert.ok(picker.getFont().includes('"tnum"'));
    assert.ok(picker.getFont().includes('"liga" 0'));
    figures.value = '';
    fire(figures, 'change');
    assert.notOk(picker.getFont().includes('"tnum"'));
    chooseFamily(picker, 'Other');
    assert.ok(picker.dialog.querySelector('.ui-fontpicker-features-container').hidden);
    assert.notOk(picker.getFont().includes('font-feature-settings'));
    picker.destroy();
});

QUnit.test('installed-font browsing is user-initiated and falls back when access is denied', async assert => {
    const original = Object.getOwnPropertyDescriptor(window, 'queryLocalFonts');
    let requests = 0;
    Object.defineProperty(window, 'queryLocalFonts', {configurable: true, value() {
        requests++;
        assert.strictEqual(this, window);
        return requests === 1 ? Promise.reject(new Error('Permission denied')) :
            Promise.resolve([{family: 'Device Face'}, {family: 'Device Face'}, {family: 'Catalog Face'}]);
    }});
    const host = document.createElement('div');
    document.querySelector('#qunit-fixture').append(host);
    const picker = new FontPicker(host, {localFonts: true, families: [{name: 'Catalog Face'}]});
    try {
        assert.equal(requests, 0);
        const browse = picker.dialog.querySelector('.ui-fontpicker-local-fonts');
        browse.click();
        await Promise.resolve();
        assert.equal(picker.localFontStatus, 'local-unavailable');
        chooseFamily(picker, 'Catalog Face');
        assert.equal(picker.selectedFamily().name, 'Catalog Face');
        browse.click();
        await Promise.resolve();
        await Promise.resolve();
        assert.equal(requests, 2);
        assert.equal(picker.dialog.querySelector('.ui-fontpicker-family-collection').value, 'installed');
        const combo = chooseFamily(picker, 'Device Face');
        assert.equal(combo.value, 'Device Face');
        assert.equal(picker.selectedFamily().name, 'Device Face');
        assert.equal(picker.localFamilies.length, 1);
    } finally {
        picker.destroy();
        if (original) Object.defineProperty(window, 'queryLocalFonts', original);
        else delete window.queryLocalFonts;
    }
});

QUnit.test('authored CSS keeps shorthand, variables, priorities and unrelated declarations', assert => {
    const host = document.createElement('input');
    const original = '/* type */ font: italic 16px/1.4 Georgia !important; color: var(--ink); --ink: blue; padding: 2px';
    host.value = original;
    document.querySelector('#qunit-fixture').append(host);
    const picker = new FontPicker(host, {preserveCss: true});
    picker.open();
    assert.equal(picker.getFont(), original);
    const size = picker.dialog.querySelector('.ui-fontpicker-size-text');
    size.value = '21';
    fire(size, 'input');
    assert.ok(picker.getFont().startsWith(original));
    assert.ok(picker.getFont().includes('font-size:21px !important'));
    size.value = '22';
    fire(size, 'input');
    assert.notOk(picker.getFont().includes('21px'));
    picker.close();
    host.style.cssText = picker.getFont();
    assert.equal(host.style.fontSize, '22px');
    assert.equal(host.style.getPropertyPriority('font-size'), 'important');
    assert.equal(host.style.getPropertyValue('--ink').trim(), 'blue');
    picker.open();
    picker.dialog.querySelector('.ui-fontpicker-css-reset').click();
    assert.ok(picker.getFont().includes('/* type */'));
    assert.ok(picker.getFont().includes('padding: 2px'));
    assert.ok(picker.getFont().includes('--ink: blue'));
    assert.notOk(picker.getFont().includes('font-size:'));
    picker.close(true);
    assert.ok(host.value.includes('font-size:22px !important'));
    picker.destroy();
});

QUnit.test('mixed text edits produce one commit patch and preview only the edited properties', assert => {
    const fixture = document.querySelector('#qunit-fixture');
    fixture.innerHTML = '<button>Font</button><span style="font-size:12px;font-weight:400">A</span>' +
        '<span style="font-size:16px;font-weight:700">B</span>';
    const [a, b] = fixture.querySelectorAll('span');
    const commits = [];
    const host = $(fixture.querySelector('button'));
    host.fontpicker({
        showOn: 'click',
        selection: [a, b],
        previewTarget: [a, b],
        commit(event, detail) { commits.push(detail.changes); }
    });
    host.fontpicker('open');
    const size = () => document.querySelector('.ui-fontpicker-size-text');
    assert.equal(size().placeholder, 'Mixed');
    size().value = '20';
    fire(size(), 'input');
    assert.equal(a.style.fontSize, '20px');
    assert.equal(b.style.fontSize, '20px');
    assert.equal(b.style.fontWeight, '700');
    assert.equal(commits.length, 0);
    host.fontpicker('close', true);
    assert.equal(a.style.fontSize, '12px');
    assert.equal(b.style.fontSize, '16px');
    assert.equal(commits.length, 0);
    host.fontpicker('open');
    size().value = '21';
    fire(size(), 'input');
    size().value = '22';
    fire(size(), 'input');
    host.fontpicker('close');
    assert.deepEqual(commits, [{'font-size': '22px'}]);
    assert.equal(b.style.fontSize, '22px');
    assert.equal(host[0].getAttribute('style'), null);
    host.fontpicker('destroy');
});
