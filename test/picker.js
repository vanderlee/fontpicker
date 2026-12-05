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
