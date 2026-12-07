# Mixed Reality

VR / Mixed Reality class blog built with Next.js (static export) and deployed to GitHub Pages.

- **Live site:** https://chebbi603.github.io/mixed-reality/

## Development

```bash
npm install
npm run dev
```

## Build & Deployment

Pushing to `main` triggers the GitHub Actions workflow in `.github/workflows/deploy.yml`, which builds the static export (`out/`) with `basePath: "/mixed-reality"` and publishes it to GitHub Pages.
