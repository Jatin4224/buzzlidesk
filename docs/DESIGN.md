# BuzzliDesk: Design system

How BuzzliDesk looks and how to build UI for it. [`PRD.md`](./PRD.md) says what to build and [`TECH-STACK.md`](./TECH-STACK.md) says which libraries to use. This file covers the visual layer: tokens, type, motion and components.

**The rule that matters most:** build from the primitives that already exist. A button is the shadcn `Button` with a variant, never a hand-styled `<a>` or `<button>`. If no variant fits, add one to the component (see [Extending a component](#extending-a-component)) rather than styling around it.

---

## 1. Principles

1. **One stage, one message.** The landing page is a single viewport: header, one claim, one action, proof underneath. Nothing scrolls, and no card grids compete with the headline.
2. **Black stage, white type, soft light.** Everything sits on black or on the video. Contrast comes from white type and white pills, and emphasis comes from a soft glow, not from colour.
3. **Geist for everything.** One family across the product: **Geist Pixel** (Square) for the voice, the headline and stat glyphs; **Geist Sans** for the work, every label, link, button and paragraph; **Geist Mono** for code.
4. **Sell the time saved, honestly.** The pitch is that owners stop sitting in the inbox answering the same questions, because the agent answers visitors from their docs and only calls them in when a person is needed. Don't use invented customer logos, user counts or uptime figures. Stats on the landing page are the PRD's v1 goals, and the code says so.
5. **Primitives first.** shadcn/ui on Base UI, styled with Tailwind tokens. Customize through variants and props in `components/ui`, never through one-off CSS.

---

## 2. Colour tokens

Defined once in [`apps/web/app/globals.css`](../apps/web/app/globals.css) inside `@theme inline`, so each one is also a Tailwind utility (`bg-pill`, `text-haze`, `shadow-glow`…).

### Landing stage

| Token                     | Value                    | Utility examples         | Used for                                              |
| ------------------------- | ------------------------ | ------------------------ | ----------------------------------------------------- |
| `--color-ink`             | `#000000`                | `bg-ink`, `text-ink`     | Page ground, text on white pills, menu icon when open |
| `--color-paper`           | `#ffffff`                | `bg-paper`, `text-paper` | Headline, nav pill, logo orb, CTA, menu sheet         |
| `--color-haze`            | `#8e8e8e`                | `text-haze`              | Stat labels and other quiet text                      |
| `--color-nav-ink`         | `#2e2e2e`                | `text-nav-ink`           | Links on the white nav pill and menu sheet            |
| `--color-pill`            | `#28282a`                | `bg-pill`                | Sign in, burger, trust rings and trust pill           |
| `--color-pill-hover`      | `#323234`                | `hover:bg-pill-hover`    | Hover state of dark pills                             |
| `--color-pill-foreground` | `#c8c8c8`                | `text-pill-foreground`   | Text on dark pills                                    |
| `--color-trust-ink`       | `#c4c2c3`                | `text-trust-ink`         | Trust pill label                                      |
| `--color-trust-edge`      | `rgb(255 255 255 / 0.4)` | `border-trust-edge`      | 1px edge on trust rings and pill                      |
| `--color-subhead`         | `#d0d0d0`                | `text-subhead/80`        | Hero subhead (always at 80% opacity)                  |

### Shadows

| Token                  | Value                                                                                          | Used for                                      |
| ---------------------- | ---------------------------------------------------------------------------------------------- | --------------------------------------------- |
| `--shadow-nav`         | `0 4px 14px rgb(0 0 0 / 0.16)`                                                                 | Logo orb, nav pill, dark pills (keep it soft) |
| `--shadow-glow`        | `0 0 0 1px rgb(255 255 255/.15), 0 0 22px rgb(255 255 255/.32), 0 0 44px rgb(255 255 255/.12)` | The primary CTA at rest                       |
| `--shadow-glow-strong` | Same, brighter                                                                                 | The primary CTA on hover                      |
| `--shadow-sheet`       | `0 20px 60px rgb(0 0 0 / 0.45)`                                                                | The mobile menu sheet                         |

### App surfaces (dashboard, widget)

The dashboard and the widget use shadcn's neutral theme tokens (`--background`, `--foreground`, `--primary`, `--muted`, `--border`, `--ring`…) from the same file, light in `:root` and dark in `.dark`. `next-themes` puts the class on `<html>`: it follows the OS until the owner picks Light or Dark in the dashboard header, and remembers the choice. Use those semantic names (`bg-background`, `text-muted-foreground`), never the landing tokens, so both themes keep working.

**Widget accent colours (PRD D-9, planned).** Owners pick one accent per workspace: blue (default), indigo, violet, pink, red, orange or green, each paired with a readable text colour chosen automatically. When the widget is built, define them as `--accent-*` tokens here and pass the chosen one to the iframe as a CSS variable. Don't hard-code hex values in widget components.

---

## 3. Typography

| Role                            | Face                                               | Loaded by                                                                                                                                                   | Token / utility       |
| ------------------------------- | -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| UI and body                     | **Geist Sans**                                     | `geist/font/sans` in `app/layout.tsx` (`--font-geist-sans`)                                                                                                 | `font-sans` (default) |
| Display (headline, stat glyphs) | **Geist Pixel Square**, falling back to Geist Mono | `geist/font/pixel` (`GeistPixelSquare`, `--font-geist-pixel-square`). For a different texture, swap in Circle, Grid, Triangle or Line from the same package | `font-display`        |
| Code                            | **Geist Mono**                                     | `geist/font/mono` (`--font-geist-mono`)                                                                                                                     | `font-mono`           |

**Scale used on the landing page** (fluid, `clamp()`):

| Element    | Size                                                           | Other                                                                                                                                                                                |
| ---------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Headline   | `clamp(28px, 6.2vw, 80px)`; `clamp(26px, 9vw, 52px)` at ≤720px | Two lines, `nowrap`, line-height 1.12 (1.05 ≤720, 1.04 ≤420), tracking −0.02em (−0.03em ≤720, −0.035em ≤420), solid white with a soft dark text shadow for legibility over the video |
| Subhead    | `clamp(13.5px + 2pt, 1.55vw + 2pt, 16.5px + 2pt)`              | Geist Sans 400, line-height 1.55, max-width `min(500px, 92%)`                                                                                                                        |
| Nav links  | `clamp(13px, 1.4vw, 15px)`                                     | Geist Sans 500, tracking −0.01em                                                                                                                                                     |
| CTA        | `clamp(13.5px, 1.5vw, 14.5px)`                                 | Geist Sans 600                                                                                                                                                                       |
| Stat value | `clamp(18px, 2.2vw, 26px)`                                     | Geist Sans 500, tracking −0.025em, `tabular-nums`                                                                                                                                    |
| Stat glyph | `clamp(22px, 3vw, 33px)`                                       | Display face                                                                                                                                                                         |
| Stat label | `clamp(11px, 1.2vw, 12.5px)`                                   | `text-haze`                                                                                                                                                                          |

Labels are sentence case. The display face is for short phrases only: never body copy, buttons or anything a user must read closely.

---

## 4. Motion

One curve everywhere: `--ease-out-expo: cubic-bezier(0.22, 1, 0.36, 1)`. Each animation is a Tailwind utility generated from `@theme`, and staggering comes from a `--d` custom property set inline (`style={{ "--d": "0.28s" }}`).

| Utility                | What it does                                              | Used on                   |
| ---------------------- | --------------------------------------------------------- | ------------------------- |
| `animate-slide-down`   | 0.7s, from −18px and transparent                          | Header                    |
| `animate-reveal`       | 0.85s, from +22px, 98% scale and 6px blur                 | Trust row, subhead, stats |
| `animate-headline`     | 0.85s, from +14px and transparent, per line (0.12s, 0.3s) | Headline lines            |
| `animate-reveal-pulse` | Reveal that overshoots to 104% before settling            | Primary CTA               |
| `animate-link-in`      | 0.4s, from +8px, staggered 50ms                           | Mobile menu links         |

Stats count up from zero with an ease-out-cubic curve (`components/landing/count-up.tsx`), once, when a quarter of the row is visible.

**Reduced motion:** every animated element also carries `motion-reduce:animate-none`, and the count-up jumps straight to its final value. Hover and press movement (`translate`, `scale`, `rotate`) goes behind `motion-safe:`, for example `motion-safe:hover:scale-[1.02]`, and a transition that moves something carries `motion-reduce:transition-none`, because `animate-none` doesn't stop transitions. Colour, opacity and shadow changes can stay. The background video is hidden, leaving the black stage. Apply the same rules to anything new that moves.

---

## 5. Components

All from `apps/web/components/ui` (shadcn, `base-nova` style on Base UI). Because they're built on Base UI, compose with the `render` prop, not `asChild`, For anything that navigates, put `buttonVariants` on a `Link` (below). The landing page still renders links through `Button` with `nativeButton={false}`, which announces them as buttons.

### Button variants added for the landing stage

| Variant  | Look                                                                         | Use for                                              |
| -------- | ---------------------------------------------------------------------------- | ---------------------------------------------------- |
| `glow`   | White pill, black semibold text, `shadow-glow`, lifts and brightens on hover | The single primary action on a dark stage            |
| `pill`   | Dark `#28282a` pill, `#c8c8c8` text, soft shadow, brightens on hover         | Secondary actions on the stage (Sign in, the burger) |
| `paper`  | White pill or circle, black content, soft shadow                             | The logo orb, the burger while open                  |
| `text`   | Muted underlined text                                                        | A link inside a sentence, with size `inline`         |
| `subtle` | Muted icon, soft hover                                                       | A control inside a field                             |

| Size         | Dimensions                                              | Use for                       |
| ------------ | ------------------------------------------------------- | ----------------------------- |
| `nav`        | Height `clamp(44px, 5.2vw, 48px)`, matches the nav pill | Sign in                       |
| `cta`        | Fluid padding, `clamp(13.5px, 1.5vw, 14.5px)` text      | Primary CTA                   |
| `orb`        | `clamp(40px, 4.4vw, 46px)` circle                       | Logo orb on desktop           |
| `orb-lg`     | 48px circle                                             | Logo orb and burger on phones |
| `form`       | Full width, 44px tall                                   | Auth form actions             |
| `inline`     | No padding, 44px tall on phones                         | Text links                    |
| `field-icon` | 36px, 44px on phones                                    | Show or hide password         |

```tsx
<Button
  variant="glow"
  size="cta"
  nativeButton={false}
  render={<Link href="/dashboard" />}
>
  Get Started
</Button>
```

Text links stay real links: put `buttonVariants({ variant, size })` on `Link`, because a `Button` rendering a link is announced as a button. Don't share class strings between call sites; add a variant to the component. `InputOTPGroup` has a `stage` variant for the same reason.

### Sheet

The mobile menu is the shadcn `Sheet` (`side="top"`), restyled as a floating white card with a 28px radius under the header. `SheetContent` gained an `overlayClassName` prop so a page can set its own backdrop. The menu uses `bg-black/62` with a 6px blur. The header sits at `z-[60]`, above the overlay, so the burger stays visible and turns into an X.

### Landing building blocks (`apps/web/components/landing`)

| Component         | Role                                                                                      |
| ----------------- | ----------------------------------------------------------------------------------------- |
| `BackgroundVideo` | Full-bleed, muted, looping cover video on black. Decorative (`aria-hidden`)               |
| `BrandOrb`        | The circular logo link: `Button variant="paper" size="orb"` with `/logo.svg` at 72%       |
| `SiteHeader`      | Orb, white nav pill with the three-dot active marker, Sign in; Sheet menu at ≤720px       |
| `Hero`            | Trust row, two-line display headline, subhead, CTA. Takes all copy as `HeroContent` props |
| `StatsRow`        | Four stats (glyph, count-up value, label), 4 columns or 2×2 at ≤720px                     |
| `CountUp`         | The animated number                                                                       |

Copy lives in `app/page.tsx`, so changing words never means touching a component.

### Extending a component

1. Need a new look for an existing primitive? Add a variant or size to its `cva` config in `components/ui/<name>.tsx`, and add it to the tables above.
2. Need a new primitive? Run `npx shadcn@latest add <component>` from `apps/web`, then customize it in place. When the CLI asks to overwrite an existing file such as `button.tsx`, answer **no**: it holds our variants.
3. Need a value that isn't a token? Add the token to `globals.css` first, then use its utility.

### Auth pages

Started from the shadcn blocks **`login-02`** and **`signup-02`**, then dressed as part of the landing stage.

- One shared layout, `app/(auth-shell)/layout.tsx`, holds the two-column frame: the brand pill top left (linking to `/`), the form in a `Card variant="stage"`, and the right-hand panel.
- **Always dark**, whatever the theme: the layout sets `dark`, so the semantic tokens resolve to their dark values on a black (`bg-ink`) ground.
- Each page renders only its form, so moving between sign-in, sign-up, verify and password reset never remounts the logo, card or video. `/onboarding` sits in the same route group and shares the frame.
- Every screen opens with `AuthHeader`: a short title in the display face and one line of Geist Sans.
- **Standard corners and no glow.** Inputs, buttons and code slots use the normal `rounded-lg`, the card and video frame `rounded-xl`. Pills and `shadow-glow` stay on the landing page. Fields use `Input variant="stage"` (44px), passwords `PasswordInput` (placeholder and show/hide), primary actions `PendingButton` (`variant="default" size="form"`), secondary ones `variant="outline"`.
- Forms use the block's `Field*` primitives, React Hook Form and Zod. Codes use the shadcn `InputOTP` directly, composed as in its docs (3 + separator + 3), with slots that fill the form column.
- The right panel plays the landing page's background video under `AuthShowcase` (a display-face headline, a subheading and an example chat showing an answer from the docs, then a handoff). It is decorative (`aria-hidden`), hidden below `lg`, and the `<video>` is only mounted once `(min-width: 1024px)` matches, so phones never download it. Reduced motion shows a still frame and no entrance motion.

### Dashboard shell

Built from the shadcn block **`dashboard-01`**, stripped of its demo content (charts, table, cards, documents and secondary nav).

- `app/dashboard/layout.tsx` holds `SidebarProvider`, `AppSidebar`, `SidebarInset` and `SiteHeader` (sidebar trigger, page title and the `ModeToggle` theme menu: Light, Dark, System). Overview, Inbox and Settings are pages inside it, so navigation re-renders only the inset. `loading.tsx` puts a skeleton in the inset, never around the sidebar.
- Sidebar header: the logo mark and "BuzzliDesk", linking to `/dashboard`.
- Navigation: exactly **Overview**, **Inbox** and **Settings**, with the active state from the pathname. Add new screens as pages under these sections before adding sidebar items.
- Footer: `NavUser` with the owner's name, email and initials avatar. Its menu holds only Sign out.
- Below `md` the sidebar is an off-canvas sheet. On desktop it collapses to an icon rail.
- Colours are only the neutral semantic and `--sidebar-*` tokens, light and dark. Never use landing tokens here.
- **Don't overwrite customized primitives.** `button.tsx` and `sheet.tsx` carry landing variants and `overlayClassName`. When `shadcn add` asks to overwrite them, answer no and never pass `--overwrite`. After any `add`, diff them and `globals.css`.

---

## 6. Layout

- **Landing stage:** `min-h-dvh` on black, so it fills one viewport and scrolls only when a short window can't fit it; a column with header (shrinks to fit), hero (`flex-1`, centred) and stats (shrinks to fit). Padding `clamp(16px, 2.4vh, 28px)` vertical and `clamp(14px, 3vw, 32px)` horizontal. Content widths: header 720px, nav pill as wide as its links up to 430px, hero 900px, stats 920px.
- **Breakpoints:** `max-[720px]` (desktop nav becomes the burger, stats become 2×2, tighter headline tracking) and `max-[420px]` (smaller trust rings, tightest tracking). Check 375px, 720px and 1280px before calling UI done.
- **Layers:** video at z-0, hero and stats at `z-[1]`, header at `z-[60]`, the Sheet overlay and popup at `z-50` (portalled).

---

## 7. Accessibility

- The video is decorative and hidden from assistive tech, and the logo image has empty alt text because the link around it carries the label.
- Links show the current page with `aria-current="page"`. The burger's label switches between "Open menu" and "Close menu", and the Sheet traps focus and closes on Escape or a click outside.
- Every interactive element is at least 44px tall on phones.
- Headline text stays real text (not an image), so it can be read, translated and selected.

---

## 8. Assets and licences

| Asset                               | Source                                                                     | Notes                                                                                  |
| ----------------------------------- | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Logo mark                           | `apps/web/public/logo.svg` (a black speech bubble with three dots)         | Placeholder mark. Replace it with the final logo at the same path                      |
| Background video                    | CloudFront MP4 (13.8 MB), URL in `components/landing/background-video.tsx` | Hosted externally. Move it to our own storage before launch so we control availability |
| Geist Sans, Geist Mono, Geist Pixel | Vercel `geist` package, OFL                                                | Bundled and self-hosted by `next/font`, no external requests                           |
| Icons                               | `lucide-react`                                                             | The trust row uses `BookOpenText`, `Bot` and `UserRound`                               |

---

## 9. Do and don't

| Do                                                     | Don't                                                 |
| ------------------------------------------------------ | ----------------------------------------------------- |
| Use `Button` variants for every clickable pill         | Style a raw `<a>` or `<button>` to look like a button |
| Put new colours in `globals.css` as tokens             | Write hex values in components                        |
| Keep the display face to headlines, titles and glyphs  | Set buttons, labels or paragraphs in the pixel font   |
| Stagger entrances with `--d` and one easing curve      | Mix curves or add looping animation to text           |
| Use real product claims backed by the PRD              | Use invented logos, customer counts or uptime figures |
| Use shadcn semantic tokens in the dashboard and widget | Reuse landing tokens inside app screens               |
