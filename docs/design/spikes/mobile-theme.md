# Spike: our theme on mobile

- **Issue:** [#146](https://github.com/orlandovallejos/movie-mates/issues/146)
- **Date:** 2026-12-23 to 2026-12-25
- **Question:** does the generated [`theme.css`](../../../packages/tokens/theme.css) work, without changes, in an
  Expo app with Uniwind?

A spike is a small throwaway build that answers one risky question. The app is deleted; this page is what stays.

## Answer

**Almost.** The token classes, a runtime poster color and a token change all work with the file as it is.
**Switching between dark and light doesn't: with Uniwind the app is always light**, and nothing warns about it.
The cause is one line per theme in the generated file, and [a small change to the generator](#the-fix) solves it
without affecting desktop. ADR 5's decision stands: Uniwind first, one theme file for all clients.

We ran it on an iPhone 17 simulator with iOS 27.3, in Expo Go.

| Unchanged file, set to dark                                                 | With the fix, dark                        | With the fix, light                         | One token changed                                                     |
| --------------------------------------------------------------------------- | ----------------------------------------- | ------------------------------------------- | --------------------------------------------------------------------- |
| ![The screen says dark but is light](screenshots/unchanged-set-to-dark.png) | ![Dark theme](screenshots/fixed-dark.png) | ![Light theme](screenshots/fixed-light.png) | ![Primary buttons and icons are purple](screenshots/token-change.png) |

The last three also have the Icon and Button corrections described below. The black heart in the second row is the
uncorrected one, kept for comparison.

## Versions

| Package      | Version | Package             | Version    |
| ------------ | ------- | ------------------- | ---------- |
| Expo         | 58.1.5  | Uniwind             | 1.14.1     |
| React Native | 0.88.2  | NativeWind          | 5.0.0-rc.2 |
| React        | 19.3.0  | react-native-css    | 4.0.0-rc.1 |
| Tailwind CSS | 4.3.5   | lucide-react-native | 1.96.0     |

The Button, Text and Icon came from react-native-reusables on the same day.

## Results with Uniwind

| Check                              | Result | What we saw                                                                                         |
| ---------------------------------- | ------ | --------------------------------------------------------------------------------------------------- |
| Token classes resolve              | Yes    | `bg-card`, `rounded-lg`, `px-gutter`, `shadow-md`, `text-2xl` give the token values                 |
| Classes outside the theme are gone | Yes    | `bg-red-500` gives no color                                                                         |
| Opacity (`bg-destructive/60`)      | Yes    | Computed from the token: `#c42b1c99`                                                                |
| Dark and light switch              | **No** | `setTheme('dark')` still gives a white background; works with [the fix](#the-fix)                   |
| Runtime color (poster tint)        | Yes    | Two posters, two tints, same class                                                                  |
| Lucide icons                       | Yes    | Size and color follow the classes; a filled icon needs [a small change](#filled-icons)              |
| One token change                   | Yes    | Changed one blue, ran `npm run tokens`: the open app turned purple without a rebuild; then reverted |

### Why the theme doesn't switch

Our file picks a theme with an attribute on the root element, `[data-theme='dark']`. React Native has no root element
and no attributes. Uniwind looks for its own marker instead (`:root` with a `.dark` or `.light` class) and doesn't
recognize ours, so it reads both blocks as plain variables. The second one, light, overwrites the first.
Classes with a `dark:` prefix do switch, so a screen can end up half and half.

### The fix

Give each block both selectors: Uniwind's and ours.

```css
/* today */
[data-theme='dark'] { … }

/* works in both */
:root:where(.dark, .dark *), [data-theme='dark'] { … }
```

It is one line in [`themeCss.ts`](../../../packages/tokens/src/themeCss.ts), and its tests. With it, `setTheme` gave the
right colors for dark, light and dark again. In a browser, the page had the same colors as today with no attribute,
with `dark`, with `light`, and with an attribute on an inner element. The
order of the two selectors doesn't matter: both orders switched.

The selector relies on how Uniwind 1.14 recognizes themes, not on something it documents. The documented way is a
`@variant dark { … }` block, which also worked, but only Uniwind defines the `light` variant, so it would need a second
generated file.

### The runtime color

On the web a component sets a CSS variable in `style`. React Native's `style` doesn't take variables, so Uniwind has a
component for it. The class is the same:

```tsx
<ScopedVariables variables={{ '--poster-tint': tint }}>
  <View className="bg-(--poster-tint)" />
</ScopedVariables>
```

### Filled icons

ADR 5 draws the liked heart with `fill="currentColor"`. On a phone that heart is **black inside**: Lucide doesn't pass
its color on as the "current" one. What worked is letting reusables' `Icon` read a fill class too, so the heart is
`text-liked fill-liked`. The `'none'` default matters: without it, every other icon turns black inside.

```tsx
const IconImpl = ({
  as: IconComponent,
  fill = 'none',
  ...props
}: IconProps) => <IconComponent fill={fill} {...props} />;

const StyledIcon = withUniwind(IconImpl, {
  // size and color as reusables has them, plus:
  fill: { fromClassName: 'className', styleProperty: 'fill' },
});
```

### Things to know when copying components

- **Some of their classes don't exist in our theme**, and nothing warns: `font-medium`, `font-extrabold`, `text-white`
  and `shadow-black/5`. `text-white` left the destructive button with a black label, because it also removes the
  default text color; `text-destructive-foreground` fixes it. In dark the button also
  needs the solid `bg-destructive`: reusables' `dark:bg-destructive/60` is too dim for that label (about 3.3:1).
- **`font-sans` shows the system font**, without an error. The token is a list of fallback fonts, but React Native
  takes a single font name. Mobile needs its own font token, and must load the font itself.
- **Text styles aren't inherited** from a parent view as they are in a browser. Every text needs its color and font,
  which is why reusables has a `Text` component.

## NativeWind 5, for comparison

Compared in Node only, not on the simulator. The unchanged file fails there too, but the other way: the app is **always dark**.

|                      | Uniwind 1.14.1     | NativeWind 5.0.0-rc.2                                                        |
| -------------------- | ------------------ | ---------------------------------------------------------------------------- |
| Unchanged file       | Always light       | Always dark                                                                  |
| What makes it switch | The selector above | A `@media (prefers-color-scheme: …)` block per theme; not the selector above |
| `1rem`               | 16                 | 14, until set to 16 (`inlineRem`)                                            |
| Line heights         | Right              | Wrong: `text-2xl` got 1280 instead of 40                                     |
| Extra dependency     | None               | Reanimated                                                                   |
| Status               | Stable             | Release candidate                                                            |

The line height bug was [fixed upstream](https://github.com/nativewind/react-native-css/pull/668) on 2026-12-23, after
the version tested here.

## What M9 should do

1. **Before M9, change the generator's selectors** as above, with a test that both are there.
2. **Use Uniwind.** NativeWind 5 stays the fallback; it would need a third way of writing the themes.
3. **Test the theme switch in CI on the mobile build**, because this failure is silent.
4. **Add a font token for mobile**, one name per weight.
5. **Give the mobile `Icon` a fill class**, as above, for the liked heart.
6. **Restyle each copied component** with our classes, and extend the lint rule from #130 to the mobile app so a class
   that doesn't exist fails.

## How it was tested

- An Expo app outside the repo, importing `packages/tokens/theme.css` through a link, with one screen: a poster
  placeholder, four Lucide icons, four Buttons, the rating colors and a theme switch.
- `expo export` for iOS, to check that it builds and to read what Uniwind generated.
- The app on the iOS Simulator: the unchanged file in both themes, the fix in both themes, and the token change.
- The same screen rendered in Node with the real Uniwind (and then NativeWind), where only the native views were
  replaced by stand-ins, to compare exact values in dark, light and dark again.
- Not tested: Android, a physical phone, and a release build on a device.
