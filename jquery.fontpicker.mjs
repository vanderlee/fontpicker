import './fontpicker.mjs';
import * as wrapper from './jquery.fontpicker.js';

export const installFontPicker = wrapper.default || globalThis.installFontPicker;
export default installFontPicker;
