# Grok Imagine Side Panel

Chrome Manifest V3 extension for generating images with the xAI Grok Imagine API from a Chrome Side Panel.

## Files

- `manifest.json`: Manifest V3 declaration, permissions, side panel path, API host permission, and extension page CSP.
- `background.js`: Configures the Side Panel and opens it from the action button.
- `sidepanel.html`: Side Panel UI structure.
- `sidepanel.css`: Vanilla CSS for the Side Panel.
- `sidepanel.js`: UI state, validation, generation flow, preview, and history rendering.
- `lib/storage.js`: `chrome.storage.local` helpers for API key, model, history, and filename collision state.
- `lib/xaiClient.js`: Direct xAI image generation API client.
- `lib/downloads.js`: Automatic image and Markdown downloads.
- `lib/history.js`: Latest-first prompt history capped at 20 items.
- `lib/utils.js`: Timestamp, formatting, model, and Markdown helpers.

## Install

1. Open `chrome://extensions`.
2. Enable `Developer mode`.
3. Click `Load unpacked`.
4. Select this folder:
   `/Users/masakielastic/Documents/Codex/2026-04-26/chrome-manifest-v3-xai-grok-imagine`
5. Pin or click the `Grok Imagine` extension action button.

## Local Check

1. Click the extension action button to open the Side Panel.
2. Enter an xAI API key and click `Save`.
3. Select `grok-imagine-image` or `grok-imagine-image-pro`.
4. Enter a prompt and click `Generate`.
5. Confirm that:
   - The latest image appears in the Side Panel preview.
   - The image is saved in Chrome Downloads.
   - A Markdown file with the same base filename is also saved.
   - The prompt appears in the latest-first history list.

Downloaded files use local time in `YYYYMMDD-HHmmss` format, for example:

- `20260426-132455.png`
- `20260426-132455.md`

If two generations happen in the same second, the extension appends `-1`, `-2`, and so on.
