const path = require('node:path');
const {test, expect} = require('@playwright/test');

const root = path.join(__dirname, '..');

test.beforeEach(async ({page}) => {
    await page.setContent('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1">' +
        '<label>Font CSS <input id="host"></label><p id="sample">A paragraph of text.</p>');
    await page.addStyleTag({path: require.resolve('@vanderlee/picker-core/style.css')});
    await page.addStyleTag({path: path.join(root, 'jquery.fontpicker.css')});
    await page.addScriptTag({path: require.resolve('@vanderlee/picker-core')});
    await page.addScriptTag({path: path.join(root, 'fontpicker.js')});
});

test('keyboard navigation exposes the active option and restores focus on cancel', async ({page}) => {
    await page.evaluate(() => { new FontPicker('#host', {showAnim: false}); });
    const host = page.getByRole('textbox', {name: 'Font CSS'});
    await host.focus();
    await host.press('Alt+ArrowDown');
    const combo = page.getByRole('combobox', {name: 'Family:'});
    await expect(combo).toBeFocused();
    await combo.fill('geor');
    await combo.press('ArrowDown');
    const id = await combo.getAttribute('aria-activedescendant');
    await expect(page.locator('#' + id)).toHaveText('Georgia');
    await combo.press('Enter');
    await expect(host).toHaveValue(/Georgia/);
    await combo.press('ArrowDown');
    await combo.press('Escape');
    await expect(combo).toHaveAttribute('aria-expanded', 'false');
    await combo.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(host).toBeFocused();
    await expect(host).toHaveValue('');
});

test('long results stay bounded and expose their logical positions', async ({page}) => {
    await page.setViewportSize({width: 320, height: 640});
    await page.evaluate(() => {
        new FontPicker('#host', {
            showAnim: false,
            families: Array.from({length: 5000}, (_, index) => ({name: 'Family ' + index}))
        });
    });
    const host = page.getByRole('textbox', {name: 'Font CSS'});
    await host.focus();
    await host.press('Alt+ArrowDown');
    const combo = page.getByRole('combobox', {name: 'Family:'});
    const options = page.getByRole('listbox', {name: 'Family:'}).getByRole('option');
    expect(await options.count()).toBeLessThan(20);
    const dialog = await page.getByRole('dialog').boundingBox();
    expect(dialog.x).toBeGreaterThanOrEqual(0);
    expect(dialog.x + dialog.width).toBeLessThanOrEqual(321);
    for (let pageIndex = 0; pageIndex < 7; pageIndex++) await combo.press('PageDown');
    const id = await combo.getAttribute('aria-activedescendant');
    const active = page.locator('#' + id);
    await expect(active).toHaveAttribute('aria-setsize', '5001');
    await expect(active).toHaveAttribute('aria-posinset', '42');
    await combo.press('Enter');
    await expect(host).toHaveValue(/Family 40/);
    await combo.fill('Family 4999');
    await expect(options).toHaveCount(1);
});

test('layout controls wrap the sample without changing the saved font', async ({page}) => {
    await page.evaluate(() => { new FontPicker('#host', {showAnim: false, previewLayout: 'paragraph'}); });
    await page.getByRole('textbox', {name: 'Font CSS'}).focus();
    const text = page.getByRole('textbox', {name: 'Preview text'});
    await text.fill('A long paragraph with enough words to wrap across several lines.');
    const width = page.getByRole('spinbutton', {name: 'Preview width (px)'});
    await width.fill('150');
    await width.press('Tab');
    const preview = page.locator('.ui-fontpicker-preview-outer');
    await expect(preview).toHaveCSS('width', '150px');
    await expect(preview).toHaveText(/wrap across/);
    const wrapped = await preview.locator('.ui-fontpicker-preview-text').evaluate(element =>
        element.getBoundingClientRect().height > Number.parseFloat(getComputedStyle(element).lineHeight));
    expect(wrapped).toBe(true);
    await page.getByRole('combobox', {name: 'Preview layout'}).selectOption('heading');
    await expect(preview).toHaveAttribute('data-layout', 'heading');
    await expect(page.getByRole('textbox', {name: 'Font CSS'})).toHaveValue('');
});

test('active option has a visible outline in forced colors', async ({page}) => {
    await page.emulateMedia({forcedColors: 'active'});
    test.skip(!await page.evaluate(() => matchMedia('(forced-colors: active)').matches),
        'This engine does not expose forced-colors emulation.');
    await page.evaluate(() => { new FontPicker('#host', {showAnim: false}); });
    const host = page.getByRole('textbox', {name: 'Font CSS'});
    await host.focus();
    await host.press('Alt+ArrowDown');
    const combo = page.getByRole('combobox', {name: 'Family:'});
    await combo.press('ArrowDown');
    const id = await combo.getAttribute('aria-activedescendant');
    await expect(page.locator('#' + id)).toHaveCSS('outline-style', 'solid');
});

test('authored CSS and mixed selections retain independent values', async ({page}) => {
    const result = await page.evaluate(() => {
        const input = document.querySelector('#host');
        input.value = 'font: italic 16px Georgia !important; color: var(--ink); --ink: blue; padding: 2px';
        const picker = new FontPicker(input, {preserveCss: true, showAnim: false});
        picker.open();
        const size = picker.dialog.querySelector('.ui-fontpicker-size-text');
        size.value = '24';
        size.dispatchEvent(new Event('input'));
        picker.close();
        const output = input.value;
        picker.destroy();

        const commits = [];
        const editor = new FontPicker(input, {
            selection: ['font-size:12px;font-weight:400', 'font-size:16px;font-weight:700'],
            showAnim: false,
            commit(event, detail) { commits.push(detail.changes); }
        });
        editor.open();
        const field = editor.dialog.querySelector('.ui-fontpicker-size-text');
        const placeholder = field.placeholder;
        field.value = '30';
        field.dispatchEvent(new Event('input'));
        editor.close();
        return {output, placeholder, commits};
    });
    expect(result.output).toContain('font: italic 16px Georgia !important');
    expect(result.output).toContain('--ink: blue');
    expect(result.output).toContain('padding: 2px');
    expect(result.output).toContain('font-size:24px !important');
    expect(result.placeholder).toBe('Mixed');
    expect(result.commits).toEqual([{'font-size': '30px'}]);
});
