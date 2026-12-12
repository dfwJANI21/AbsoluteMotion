# Absolute Motion

A scroll-driven web experience about the Koenigsegg Jesko Absolut. An opening film follows the car from its front profile to the rear performance readouts. The rest of the site explores its aerodynamics, bodywork, and powertrain, then moves into a Koenigsegg model gallery and an awards section.

[Open the hosted preview](https://absolute-motion-jesko-preview.friendlybeacon8.chatgpt.site/)

## Run locally

Use Node.js 22.12 or newer.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173/`.

### VS Code Live Server

Start Live Server from the folder containing the `AbsoluteMotion` checkout and open `http://localhost:5500/AbsoluteMotion/`. The entry page redirects to the compiled site in `dist/`, which is included in the repository.

### Build and preview

```sh
npm run build
npm run preview
```

If Live Server opens the checkout itself as the server root, use `http://localhost:5500/`. Run `npm run build` after editing the source to refresh the compiled copy that Live Server serves.

## How it works

- **React and Vite** render and build the site.
- **GSAP ScrollTrigger and Lenis** drive the film scrub, performance counters, engine close-ups, and horizontal model gallery.
- **Reduced motion** adjusts scroll effects and provides static alternatives where applicable.

Source code lives in `src/`, and local photos and video live in `public/media/`.

## Credits

Vehicle information and model photography are sourced from [Koenigsegg](https://www.koenigsegg.com/model/jesko-absolut). Award references are drawn from [Koenigsegg’s history](https://www.koenigsegg.com/history). The opening film and Powertrain photograph were supplied for the project. The footer pairs excerpts from the opening film with [Transalpina aerial footage on Pexels](https://www.pexels.com/video/dn67c-transalpina-18921613/).
