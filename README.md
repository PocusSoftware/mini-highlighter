# Mini Highlighter

Highlight text on any page.

![Mini Highlighter toolbar](assets/toolbar.png)

## Usage

- Select text and pick a color from the toolbar.
- Click a highlight to recolor it.
- Click the active color again to remove that highlight.
- Use the rainbow circle for a custom color.
- Use the eraser to clear all highlights.
- Press `Esc` to hide the toolbar.

Highlights are not saved, a page reload clears them.

## Install

Zip `manifest.json`, `content.js` and `content.css` with `manifest.json` at the root:

```sh
zip mini-highlighter.zip manifest.json content.js content.css
```

In Ladybird, first open `about:settings#advanced` and turn on "Allow unsigned extensions". Then open the Ladybird menu, choose Extensions, then "Install from file…" and select the zip. It is a Manifest V2 content-script extension.

## License

MIT
