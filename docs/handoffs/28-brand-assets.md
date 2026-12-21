# Issue #28 — Brand asset integration

## Approved asset
- The supplied CodnBots robot/CB artwork is the sole approved logo.
- The repository asset is a 256×256 PNG prepared from the supplied image for GUI use. No logo geometry, lettering, or palette was redesigned.
- The same file is used for the browser favicon and Apple touch icon so the artwork remains consistent.

## Integration
- Added a shared `BrandLogo` component.
- Replaced the former three-bar mark on Welcome and Workspace.
- Replaced the inline CB monogram in Studio.
- Added the approved mark to Block Lab and Account Access.
- Added favicon and Apple touch icon links in `index.html`.
- Kept page-specific product labels (Field Studio, Block Lab, Account Access) beside the shared mark.

## Verification status
- Source-level integration and required import/replacement checks were completed while preparing this commit.
- A local TypeScript/Vite build and desktop/mobile browser screenshots have not been run or captured in this remote GitHub editing session. These remain explicit review checks; no results are claimed.
