# 📱 WEBSITE TO APP CONVERSION - PART 4: DESIGN SPECIFICATIONS

## 🎨 COMPLETE DESIGN SYSTEM

### Typography:

**Font Family**: System fonts (San Francisco on iOS, Roboto on Android)

**Font Sizes**:
- Heading 1: 48px (3xl) - Page titles
- Heading 2: 36px (2xl) - Section titles
- Heading 3: 24px (xl) - Card titles
- Body Large: 18px (lg) - Important text
- Body: 16px (base) - Regular text
- Body Small: 14px (sm) - Secondary text
- Caption: 12px (xs) - Labels, hints
- Tiny: 10px (2xs) - Badges, timestamps

**Font Weights**:
- Black: 900 - Main headings
- Bold: 700 - Subheadings, buttons
- Semibold: 600 - Labels
- Medium: 500 - Body text
- Regular: 400 - Secondary text

### Spacing System:

- 4px (1) - Tight spacing
- 8px (2) - Small spacing
- 12px (3) - Default spacing
- 16px (4) - Medium spacing
- 24px (6) - Large spacing
- 32px (8) - XL spacing
- 48px (12) - Section spacing
- 64px (16) - Page spacing

### Border Radius:

- Small: 8px (rounded-lg) - Inputs, small buttons
- Medium: 12px (rounded-xl) - Cards, buttons
- Large: 16px (rounded-2xl) - Modals, large cards
- XL: 24px (rounded-3xl) - Hero sections
- Full: 9999px (rounded-full) - Pills, avatars

### Shadows:

**Light Mode**:
- Small: `0 1px 2px rgba(0,0,0,0.05)`
- Medium: `0 4px 6px rgba(0,0,0,0.1)`
- Large: `0 10px 15px rgba(0,0,0,0.1)`
- XL: `0 20px 25px rgba(0,0,0,0.1)`

**Dark Mode**:
- Small: `0 1px 2px rgba(0,0,0,0.3)`
- Medium: `0 4px 6px rgba(0,0,0,0.4)`
- Large: `0 10px 15px rgba(0,0,0,0.5)`
- XL: `0 20px 25px rgba(0,0,0,0.6)`

### Animations:

**Durations**:
- Fast: 150ms - Hover effects
- Normal: 300ms - Transitions
- Slow: 500ms - Page transitions
- Very Slow: 700ms - Complex animations

**Easing**:
- ease-in-out - Default
- ease-out - Entrances
- ease-in - Exits
- spring - Bouncy effects

**Common Animations**:
1. Fade In: opacity 0 → 1
2. Slide In: translateY(20px) → 0
3. Scale In: scale(0.95) → 1
4. Bounce: Custom keyframe
5. Float: translateY(0) → -15px → 0 (infinite)
6. Pulse: scale(1) → 1.05 → 1 (infinite)
7. Spin: rotate(0) → 360deg (infinite)

---

## 📱 MOBILE APP SPECIFIC COMPONENTS

### 1. Bottom Navigation Bar

**Height**: 60px + safe area inset
**Background**: White (light) / Dark (dark) with blur
**Border**: Top border (light gray / white/10)

**Items** (5 tabs):
1. Home (LayoutDashboard icon)
2. POS (ShoppingCart icon)
3. Products (Package icon)
4. Analytics (TrendingUp icon)
5. More (Menu icon)

**Active State**:
- Icon color: Indigo-600
- Label color: Indigo-600
- Background: Indigo-50 (light) / Indigo-500/10 (dark)
- Indicator line on top

**Inactive State**:
- Icon color: Gray-400
- Label color: Gray-600
- No background

### 2. Floating Action Button (FAB)

**Size**: 56x56px
**Position**: Bottom right, 16px from edges
**Background**: Gradient (indigo → purple)
**Shadow**: Large elevation
**Icon**: Plus (white)

**Actions Menu** (expands upward):
- Add Product
- New Sale
- Quick Scan
- Add Staff

### 3. App Bar (Top)

**Height**: 56px + status bar
**Background**: White/80 (light) / Dark/80 (dark) with blur
**Border**: Bottom border

**Left**: Back button or Menu button
**Center**: Page title
**Right**: Actions (Search, Notifications, More)

### 4. Cards

**Product Card**:
- Image: 16:9 aspect ratio
- Padding: 16px
- Border radius: 16px
- Shadow: Medium
- Hover: Scale 1.02, shadow large

**Stat Card**:
- Icon: 40x40px in colored circle
- Value: 32px bold
- Label: 12px uppercase
- Background: Gradient or solid
- Border radius: 20px

**List Item Card**:
- Height: 72px
- Padding: 12px 16px
- Border radius: 12px
- Divider: Bottom border (optional)

### 5. Buttons

**Primary Button**:
- Height: 48px
- Padding: 12px 24px
- Background: Gradient (indigo → purple)
- Text: White, 14px bold, uppercase
- Border radius: 12px
- Shadow: Medium
- Active: Scale 0.95

**Secondary Button**:
- Height: 48px
- Padding: 12px 24px
- Background: Transparent
- Border: 2px solid indigo-600
- Text: Indigo-600, 14px bold
- Border radius: 12px

**Icon Button**:
- Size: 40x40px
- Background: Gray-100 (light) / White/10 (dark)
- Icon: 20x20px
- Border radius: 10px

**FAB**:
- Size: 56x56px
- Background: Gradient
- Icon: 24x24px white
- Border radius: 28px
- Shadow: XL

### 6. Inputs

**Text Input**:
- Height: 48px
- Padding: 12px 16px
- Border: 2px solid gray-300
- Border radius: 12px
- Focus: Border indigo-500, shadow
- Icon: Left padding 48px if icon present

**Search Input**:
- Height: 44px
- Padding: 10px 16px 10px 44px
- Background: Gray-100 (light) / White/5 (dark)
- Border: None
- Border radius: 22px
- Icon: Search, left 12px

**Dropdown**:
- Height: 48px
- Padding: 12px 16px
- Border: 2px solid gray-300
- Border radius: 12px
- Icon: ChevronDown, right 12px

### 7. Modals

**Bottom Sheet** (Mobile):
- Slides up from bottom
- Rounded top corners (24px)
- Handle bar at top (40x4px)
- Backdrop: Black/50
- Swipe down to dismiss

**Full Screen Modal**:
- Slides from right
- App bar at top
- Close button (X)
- Content area
- Action buttons at bottom

**Dialog**:
- Center of screen
- Max width: 90% or 400px
- Border radius: 20px
- Padding: 24px
- Backdrop: Black/50

### 8. Lists

**Simple List**:
- Item height: 56px
- Padding: 8px 16px
- Divider: 1px gray-200

**Card List**:
- Item: Card component
- Spacing: 12px between items
- Padding: 16px horizontal

**Grid List**:
- Columns: 2 (mobile), 3 (tablet), 4 (desktop)
- Gap: 16px
- Aspect ratio: 1:1 or 3:4

### 9. Badges

**Notification Badge**:
- Size: 20x20px
- Background: Red-500
- Text: White, 10px bold
- Border radius: 10px
- Position: Top right of icon

**Status Badge**:
- Height: 24px
- Padding: 4px 12px
- Border radius: 12px
- Text: 11px bold, uppercase
- Colors:
  - Success: Green-100 bg, Green-800 text
  - Warning: Amber-100 bg, Amber-800 text
  - Error: Red-100 bg, Red-800 text
  - Info: Blue-100 bg, Blue-800 text

### 10. Loading States

**Spinner**:
- Size: 40x40px
- Border: 4px
- Color: Indigo-600
- Animation: Spin 1s linear infinite

**Skeleton**:
- Background: Gray-200 (light) / White/5 (dark)
- Animation: Pulse
- Border radius: Match content

**Progress Bar**:
- Height: 4px
- Background: Gray-200
- Fill: Indigo-600
- Border radius: 2px

---

## 🎯 MOBILE APP NAVIGATION FLOW

### Onboarding Flow:
1. Splash Screen (2s)
2. Welcome Slides (3 slides)
3. Login/Register Choice
4. Authentication
5. OTP Verification
6. Shop Setup (if new)
7. Dashboard

### Main Navigation:
- Bottom Tabs (5 tabs)
- Drawer Menu (hamburger)
- Deep Links
- Push Notifications

### Gestures:
- Swipe left/right: Navigate tabs
- Swipe down: Refresh
- Long press: Context menu
- Pinch: Zoom (images)
- Double tap: Like

---

## 📊 RESPONSIVE BREAKPOINTS

- Mobile: < 640px
- Tablet: 640px - 1024px
- Desktop: > 1024px
- Large Desktop: > 1440px

### Mobile Adaptations:
- Single column layouts
- Bottom navigation
- Hamburger menu
- Full-width cards
- Stacked forms
- Collapsible sections

### Tablet Adaptations:
- 2-column layouts
- Side navigation (optional)
- Larger touch targets
- Split views

### Desktop Adaptations:
- Multi-column layouts
- Sidebar navigation
- Hover effects
- Keyboard shortcuts
- Larger data tables

---

