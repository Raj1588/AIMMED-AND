# Mobile & Tablet Responsive Guide

This guide explains how the AIMMED application is made responsive for mobile and tablet devices.

## Overview

The app uses **Tailwind CSS** responsive breakpoints for mobile-first design:
- `sm:` → 640px and up (large phones/small tablets)
- `md:` → 768px and up (tablets)
- `lg:` → 1024px and up (laptops/desktops)
- `xl:` → 1280px and up (large screens)

## Key Responsive Components

### 1. Dashboard Layout (`src/pages/Dashboard.tsx`)
- Uses `flex flex-col md:flex-row` for stacking on mobile, side-by-side on desktop
- Mobile menu trigger (`SidebarTrigger`) visible only on mobile (`md:hidden`)
- Main content padding: `p-3 sm:p-4 md:p-6`

### 2. Sidebar (`src/components/ui/sidebar.tsx`)
- Automatically converts to a **Sheet** (slide-out drawer) on mobile
- Desktop: Fixed sidebar, collapsible
- Mobile: Full-screen overlay when opened

### 3. Header (`src/components/DashboardHeader.tsx`)
- Responsive padding: `px-3 sm:px-4 md:px-6`
- Avatar size: `h-8 w-8 sm:h-10 sm:w-10`
- Some elements hidden on mobile: `hidden sm:block`, `hidden md:block`
- Dropdown menu includes search on mobile

### 4. Appointment Cards (`src/components/AppointmentManagement.tsx`)
- Card layout: `flex-col lg:flex-row` for content stacking
- Form grids: `grid-cols-1 sm:grid-cols-2` and `grid-cols-1 sm:grid-cols-3`
- Action buttons wrap using `flex-wrap gap-2`
- Text sizes: `text-xs sm:text-sm`

## Responsive Patterns Used

### Spacing
```css
p-3 sm:p-4 md:p-6      /* Progressive padding */
gap-2 sm:gap-3 md:gap-4 /* Progressive gaps */
space-y-2 sm:space-y-4  /* Progressive vertical spacing */
```

### Typography
```css
text-sm sm:text-base md:text-lg  /* Progressive text sizes */
text-xl sm:text-2xl md:text-3xl  /* Progressive headings */
```

### Layout
```css
flex-col sm:flex-row    /* Stack → Row */
grid-cols-1 sm:grid-cols-2 md:grid-cols-3  /* Responsive grids */
hidden sm:block         /* Hide on mobile, show on tablet+ */
sm:hidden               /* Show on mobile, hide on tablet+ */
```

### Width
```css
w-full sm:w-auto        /* Full width mobile, auto desktop */
max-w-[95vw] sm:max-w-2xl  /* Viewport-based max-width */
```

## Testing Responsiveness

1. **Browser DevTools**: Use Chrome/Firefox responsive mode (F12 → Toggle device toolbar)
2. **Lovable Preview**: Click the phone/tablet/desktop icons above the preview window
3. **Real devices**: Test on actual phones and tablets for touch interactions

## Adding Responsive Styles

When adding new components, follow this pattern:

```tsx
<div className="
  p-3 sm:p-4 md:p-6           /* Spacing */
  text-sm sm:text-base         /* Typography */
  flex flex-col sm:flex-row    /* Layout */
  gap-2 sm:gap-4               /* Gaps */
">
  <div className="w-full sm:w-1/2">  /* Width */
    Content
  </div>
</div>
```

## Performance Optimizations

- Debounce time increased to 1000ms for real-time updates
- React Query staleTime: 60 seconds
- Cache time: 10 minutes
- No automatic retries to reduce network load
