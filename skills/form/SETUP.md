# Installing microkit

Needs Svelte 5.29+, Tailwind 4 and daisyUI 5.

```bash
pnpm add @steveesamson/microkit@^3.1.0 @steveesamson/microform@^2.3.2
pnpm add -D daisyui@^5.8.0
```

In the app's main CSS file:

```css
@import 'tailwindcss';
@plugin 'daisyui';
@source '../../node_modules/@steveesamson/microkit/dist';
```

The `@source` path is relative to the CSS file; this one is for `src/routes/layout.css`. Fields that render unstyled mean it is wrong. `@tailwindcss/forms` also restyles inputs, so leave it out.

If the app has no Tailwind, ask before adding it: it affects the whole app. The alternative is [MICROFORM.md](MICROFORM.md).
