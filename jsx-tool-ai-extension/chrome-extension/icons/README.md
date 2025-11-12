# Extension Icons

This directory should contain the extension icons in the following sizes:

- `icon16.png` - 16x16 pixels (toolbar icon)
- `icon32.png` - 32x32 pixels (toolbar icon @2x)
- `icon48.png` - 48x48 pixels (extension management)
- `icon128.png` - 128x128 pixels (Chrome Web Store)

## Creating Icons

You can create icons using any graphic design tool. The icon should:

- Be simple and recognizable at small sizes
- Use colors that work well on both light and dark backgrounds
- Represent code/JSX/React in some way
- Match the brand colors (primary blue: #0ea5e9)

## Temporary Solution

For development, you can create simple placeholder icons using any online icon generator or copy icons from a React/JSX related project.

Alternatively, use this simple approach:
1. Create a square image with the letters "JSX" or the React logo
2. Export it in multiple sizes
3. Place them in this directory

The extension will still work without custom icons, but Chrome will show a default placeholder.
