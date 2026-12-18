# Mini Highlighter

Highlight text on any page to mark sections, for example for screenshots in arguments.

![Mini Highlighter toolbar](assets/screenshot.png)

## Usage

- Select text and pick a color from the toolbar.
- Click a highlight to recolor it.
- Click the active color again to remove that highlight.
- Use the rainbow circle for a custom color.
- Use the eraser to clear all highlights, or press `Alt+Z`.
- Press `Esc` to hide the toolbar.

Highlights are not saved, a page reload clears them.

## Install

Zip `manifest.json`, `content.js` and `content.css` with `manifest.json` at the root:

```sh
zip mini-highlighter.zip manifest.json content.js content.css
```

In Ladybird, open the Ladybird menu, choose Extensions, then "Install from file…" and select the zip. It is a Manifest V2 content-script extension, so it should also load in Firefox as a temporary add-on.

## License

MIT
