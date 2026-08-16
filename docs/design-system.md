# CareBridge Design System

## Brand Feel

CareBridge should feel like a funded healthcare startup preparing for App Store launch: calm, clean, premium, accessible, and trustworthy. It borrows the system polish of Apple Health, the quiet structure of Notion and Linear, the clarity of Stripe, and the restraint of modern wellness products.

## Palette

| Role | Color |
| --- | --- |
| Primary background | `#FAFBFC` |
| Secondary background | `#F4F6F8` |
| Cards | `#FFFFFF` |
| Primary accent | `#EFC7D2` |
| Secondary accent | `#A85F73` |
| Primary action | `#3867F3` |
| Success | `#1F9D55` |
| Warning | `#B7791F` |
| Error | `#D92D20` |
| Primary text | `#111827` |
| Secondary text | `#667085` |
| Dividers | `#E5E7EB` |

## Color Rules

- The app remains mostly white.
- Blush appears only in accents, icon wells, progress, AI thinking, and small highlight details.
- Blue is reserved for primary action and trust moments.
- Avoid full pink surfaces. Use neutral backgrounds for primary structure.
- Avoid gradients entirely.

## Radius

- Primary card radius: `24px`
- Large floating surface: `32px`
- Buttons and pills: fully rounded

## Typography

- iOS: SF Pro Display fallback through system font
- Android / cross-platform: Inter fallback
- Large headings, readable body copy, no negative letter spacing

## Elevation

Shadows should be soft, wide, and low opacity:

- Card: subtle depth
- Floating bottom nav: elevated glass card
- Pressed card: slight scale down, no loud color flash

## Components

### SoftCard

Premium rounded container with white or very subtle blush background, 24px radius, fine divider, and soft shadow.

### AnimatedPressable

Shared press primitive. Press feedback is a gentle scale to `0.975`.

### IconBubble

Minimal icon container. Most bubbles use low-opacity rose wash; trust and action states use blue wash.

### AIThinkingCard

Elegant thinking state with a sparkle line icon and three pulsing pink dots.

Example states:

- Reading your medical document...
- Simplifying complex terminology...
- Organizing your next steps...

### BottomNav

Floating glass-like card with soft shadow, 32px radius, and pink active state.

## Accessibility

- Minimum touch target: 44px
- Primary buttons: 56px height
- Body type: 16px / 24px
- High-contrast primary text
- Calm motion; no rapid loops except subtle AI dots
- Avoid dense medical jargon on primary screens
