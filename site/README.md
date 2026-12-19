# Veil website

Next.js 16, React 19, Tailwind v4, Motion. Builds to a static site.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in out/, deploy to any static host
```

- Copy and data (detectors, FAQ, roadmap, changelog): `lib/data.ts`
- Design tokens: `app/globals.css`
- Background shader: `components/glass-glow.tsx`
