# Change Log
All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](http://keepachangelog.com/) 
and this project adheres to [Semantic Versioning](http://semver.org/).

## Unreleased

- Added authored CSS preservation, mixed-selection editing, and commit events for editor undo integration.
- Added layout and width controls for the preview and virtualized large family lists.
- Added Chromium, Firefox, and WebKit accessibility and layout checks in CI.

- Added a keyboard-accessible family combobox, catalog metadata filters, favorites, and named collections.
- Added live preview on target text with rollback on cancel, and OpenType controls driven by family metadata.
- Added opt-in installed-font browsing through the browser's Local Font Access API.

- Added searchable font families, recent families, and configurable typography presets.
- Added caller-supplied web fonts, family-specific styles, and variable font axis controls.
- Added editable preview text and a CSS editor that preserves explicit reset values and unitless line height.

- Added standalone browser, CommonJS, and ES module entry points with optional jQuery and jQuery UI peers.
- Added a text-color control and completed live preview, alternate-field updates, and popup commit and cancel behavior.
- Fixed font copying, control synchronization, disabled state, and widget cleanup.

## 0.1.3 - 2016-10-31
### Fixed
- Fixed `Font.copy()`.

### Added
- Added some unittests for the `Font` model.

## 0.1.2 - 2016-10-23
### Added
- Added `inlineFrame` option.
- Added several missing translation strings.

### Changed
- Lots of code refactoring; brought in-line with [Colorpicker](https://github.com/vanderlee/colorpicker)
- Renamed option `previewText` to `preview`.
- Renamed translation key `previewText` to `preview`.