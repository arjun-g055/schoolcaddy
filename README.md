# SchoolCaddy

SchoolCaddy is a Chrome extension for saving frequently used links and opening all or selected links in new tabs.

## Install for local development

1. Download or clone this repository.
2. In Chrome, open `chrome://extensions`.
3. Turn on **Developer mode**.
4. Choose **Load unpacked** and select this repository folder.
5. Open the SchoolCaddy extension and use **Manage Links** to add links.

## Features

- Save, select, and remove quick links
- Open selected links or all saved links in tabs
- Export and import link lists
- Store links using Chrome extension storage

## Permissions

The extension requests `tabs`, `tabGroups`, `storage`, and `downloads` to open and organize tabs, save link settings, and export link lists.

## Privacy

Link lists are stored in the browser using extension storage. Treat exported link files as private if they contain authenticated or personal URLs. The options page loads the Raleway font from Google Fonts.

## Repository contents

- `manifest.json` — Chrome extension manifest
- `popup.html`, `js/popup.js`, `css/popup.css` — extension popup
- `options.html`, `js/options.js`, `css/options.css` — link management page
- `images/` — extension icons and assets
- `js/jquery-3.5.1.min.js` — vendored jQuery dependency

## License

No license has been selected. Until one is added, standard copyright applies and others do not have permission to reuse, modify, or distribute this code.
