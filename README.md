# Page Updater Chrome Extension

A Chrome extension that automatically replaces "2763" with "2762" in page content and URLs on the domain `2763pages.on.websim.com`.

## Features

- **Automatic Text Replacement**: Replaces all instances of "2763" with "2762" in visible page text
- **URL Modification**: Updates URLs in links, images, and other elements containing "2763"
- **Dynamic Content Support**: Uses MutationObserver to handle dynamically loaded content
- **Toggle Functionality**: Easy enable/disable via popup interface
- **Performance Optimized**: Efficient DOM traversal and replacement algorithms
- **Domain Specific**: Only activates on the target domain for security

## Installation

### Option 1: Load Unpacked Extension (Development)

1. **Download or Clone** this repository to your computer
2. **Open Chrome** and navigate to `chrome://extensions/`
3. **Enable Developer Mode** by clicking the toggle in the top-right corner
4. **Click "Load unpacked"** and select the extension directory
5. **Verify Installation** - you should see "Page Updater" in your extensions list

### Option 2: Manual Installation

1. **Download** all files from this repository
2. **Create a folder** on your computer for the extension
3. **Copy all files** into the folder:
   - `manifest.json`
   - `background.js`
   - `content.js`
   - `popup.html`
   - `popup.js`
   - `icon16.png`
   - `icon48.png`
   - `icon128.png`
4. **Follow steps 2-5** from Option 1 above

## Usage

### Basic Operation

1. **Navigate** to any page on `2763pages.on.websim.com`
2. **The extension activates automatically** and begins replacing content
3. **Click the extension icon** in the Chrome toolbar to open the control panel

### Control Panel Features

- **Status Display**: Shows whether the extension is currently active
- **Toggle Button**: Enable or disable the replacement functionality
- **Domain Information**: Confirms which domain the extension works on

### What Gets Replaced

- ✅ All text content containing "2763" → "2762"
- ✅ URLs in `href` attributes (links)
- ✅ URLs in `src` attributes (images, scripts)
- ✅ URLs in `action` and `formaction` attributes (forms)
- ✅ URLs in `poster` attributes (videos)
- ✅ Dynamically loaded content

### What Doesn't Get Replaced

- ❌ Content in `<script>` and `<style>` tags
- ❌ Content on other domains
- ❌ Content when extension is disabled

## Technical Details

### Files Structure

```
extension/
├── manifest.json       # Extension configuration
├── background.js       # Service worker for lifecycle management
├── content.js         # Main replacement logic
├── popup.html         # User interface
├── popup.js          # Popup functionality
└── icons/            # Extension icons
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

### Key Components

- **Content Script**: Runs on target pages to perform replacements
- **Background Script**: Manages extension state and lifecycle
- **Popup Interface**: Provides user control and status information
- **MutationObserver**: Monitors DOM changes for dynamic content

### Permissions Required

- `storage`: To save enable/disable state
- `activeTab`: To communicate with active tabs
- `host_permissions`: Access to the target domain

## Troubleshooting

### Extension Not Working

1. **Check the domain** - Extension only works on `2763pages.on.websim.com`
2. **Verify it's enabled** - Click the extension icon and check status
3. **Refresh the page** - Sometimes a page refresh helps
4. **Check Chrome extensions page** - Ensure the extension is enabled

### Performance Issues

1. **Disable temporarily** if page loading is slow
2. **Check browser console** for any error messages
3. **Try refreshing** the page to restart the content script

### Common Issues

- **"Extension doesn't work on this page"**: You may be on a different domain
- **"No changes visible"**: The page might not contain "2763" text
- **"Toggle button not working"**: Try refreshing the page after toggling

## Development

### Making Changes

1. **Edit the source files** as needed
2. **Go to** `chrome://extensions/`
3. **Click the refresh button** on the Page Updater extension
4. **Refresh target pages** to see changes

### Testing

1. **Visit** `2763pages.on.websim.com` (if available)
2. **Look for text containing "2763"** 
3. **Verify it changes to "2762"**
4. **Test the toggle functionality** in the popup
5. **Check dynamic content** by inspecting network requests

## Privacy & Security

- **No data collection**: Extension doesn't send data anywhere
- **Local operation only**: All processing happens in your browser
- **Domain restricted**: Only activates on the specified domain
- **Open source**: All code is visible and auditable

## Support

For issues or questions:

1. **Check the troubleshooting section** above
2. **Review browser console** for error messages
3. **Verify all files** are properly installed
4. **Test with fresh browser profile** if needed

## Version History

- **v1.0.0**: Initial release with core replacement functionality

---

**Note**: This extension is designed for the specific domain `2763pages.on.websim.com`. It will not function on other websites for security reasons.