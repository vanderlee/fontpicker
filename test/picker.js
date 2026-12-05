QUnit.module('picker');

function fire(element, type) {
    element.dispatchEvent(new Event(type, {bubbles: true}));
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
    assert.equal(view.querySelector('.ui-fontpicker-family-select').value, 'Georgia');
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
    const families = picker.dialog.querySelector('.ui-fontpicker-family-select');
    search.value = 'times';
    fire(search, 'input');
    assert.deepEqual([...families.options].filter(option => !option.hidden).map(option => option.value),
        ['Times New Roman']);
    assert.equal(picker.getFont(), '', 'filtering leaves the font unchanged');
    families.value = 'Times New Roman';
    fire(families, 'change');
    assert.ok(picker.getFont().includes('Times New Roman'));
    picker.close();
    picker.open();
    assert.equal(picker.dialog.querySelector('.ui-fontpicker-recent option:last-child').textContent, 'Times New Roman');
    const family = picker.dialog.querySelector('.ui-fontpicker-family-select');
    family.value = 'Verdana';
    fire(family, 'change');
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
    const family = picker.dialog.querySelector('.ui-fontpicker-family-select');
    family.value = 'Georgia';
    fire(family, 'change');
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
