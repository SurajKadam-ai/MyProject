# 🎨 Compliance & Audit Log Report - Visual Design Specification

## 📐 Layout Structure

```
┌─────────────────────────────────────────────────────────────────────────┐
│  HEADER                                                                  │
│  ┌────────────────────────────────────┬────────────────────────────┐   │
│  │ Compliance & Audit Log Report      │  [Refresh] [Export All]    │   │
│  │ Monitor all system activities...   │                             │   │
│  └────────────────────────────────────┴────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  STATISTICS CARDS (4 columns)                                            │
│  ┌────────────┬────────────┬────────────┬────────────┐                 │
│  │ 📊 Total   │ 👤 Unique  │ ⏰ Recent  │ 🛡️ Top     │                 │
│  │ Audit Logs │ Users      │ Activity   │ Action     │                 │
│  │    1,247   │     24     │    156     │  Update    │                 │
│  │ Filtered   │ Active     │ Last 24hrs │ 342 times  │                 │
│  └────────────┴────────────┴────────────┴────────────┘                 │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  FILTERS SECTION (Sticky - Blue gradient background)                    │
│  ┌───────────────────────────────────────────────────────────────────┐ │
│  │ 🔍 Advanced Filters                      [Reset Filters]          │ │
│  ├───────────────────────────────────────────────────────────────────┤ │
│  │ [📅 From Date] [📅 To Date] [👤 User] [🛡️ Role] [📁 Module] [⚡ Action] │
│  │                                                                    │ │
│  │ Active Filters: [User: John Doe] [Role: admin] [Action: create]  │ │
│  └───────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  DATA TABLE (White card with shadow)                                    │
│  ┌───────────────────────────────────────────────────────────────────┐ │
│  │ 📜 Audit Trail (1,247 records)        [CSV] [PDF]                │ │
│  ├────────┬──────┬──────┬────────┬────────┬─────────┬─────────────┤ │
│  │ Date & │ User │ Role │ Module │ Action │ Details │   Actions   │ │
│  │  Time  │      │      │        │        │         │             │ │
│  ├────────┼──────┼──────┼────────┼────────┼─────────┼─────────────┤ │
│  │ Jan 30 │ [JD] │[🛡️]  │ [Candi │ [🟢]   │ Create  │ [Details]   │ │
│  │ 10:30  │ John │admin │ date🔗]│ create │ new...  │ [📥]        │ │
│  │  AM    │ Doe  │      │        │        │         │ (on hover)  │ │
│  ├────────┼──────┼──────┼────────┼────────┼─────────┼─────────────┤ │
│  │ Jan 30 │ [MS] │[🛡️]  │ [Job   │ [🔵]   │ Update  │ [Details]   │ │
│  │ 09:15  │ Mary │hr_mgr│ Req🔗] │ update │ salary  │ [📥]        │ │
│  │  AM    │Smith │      │        │        │ range   │ (on hover)  │ │
│  ├────────┼──────┼──────┼────────┼────────┼─────────┼─────────────┤ │
│  │ Jan 29 │ [BJ] │[🛡️]  │ [Appli │ [🔴]   │ Deleted │ [Details]   │ │
│  │ 04:45  │ Bob  │recru │ cation │ delete │ appli.. │ [📥]        │ │
│  │  PM    │Jones │iter  │ 🔗]    │        │         │ (on hover)  │ │
│  └────────┴──────┴──────┴────────┴────────┴─────────┴─────────────┘ │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  FOOTER INFO BAR (Light blue background)                                │
│  🛡️ Read-only access  |  🔄 Auto-refresh: 24 hrs  |  Last updated: ... │
└─────────────────────────────────────────────────────────────────────────┘
```

## 🎨 Color Palette

### Primary Colors
```css
Background Gradient: from-slate-50 to-blue-50
Primary Gradient: from-blue-600 to-indigo-600
Card Background: white
Border Color: slate-200
```

### Action Badge Colors
```css
🟢 Create:  bg-green-100 text-green-800 border-green-200
🔵 Update:  bg-blue-100 text-blue-800 border-blue-200
🔴 Delete:  bg-red-100 text-red-800 border-red-200
⚪ View:    bg-gray-100 text-gray-800 border-gray-200
🟣 Login:   bg-purple-100 text-purple-800 border-purple-200
🟠 Logout:  bg-orange-100 text-orange-800 border-orange-200
🟡 Export:  bg-yellow-100 text-yellow-800 border-yellow-200
```

### UI Element Colors
```css
Hover Row: bg-blue-50
Focus Ring: ring-blue-500
Border Accent: border-l-4 border-l-blue-500
Shadow: shadow-sm → shadow-md (on hover)
```

## 📊 Statistics Cards Design

```
┌──────────────────────────────────┐
│ border-l-4 border-l-blue-500     │
│ ┌────────────────────────────┐   │
│ │ 📊 Total Audit Logs        │   │
│ │ text-sm text-muted         │   │
│ └────────────────────────────┘   │
│                                   │
│     1,247                         │
│     text-2xl font-bold            │
│     text-blue-600                 │
│                                   │
│     Filtered results              │
│     text-xs text-muted            │
└──────────────────────────────────┘
```

**Variations:**
- Card 1: Blue border + Blue text
- Card 2: Green border + Green text
- Card 3: Purple border + Purple text
- Card 4: Orange border + Orange text

## 🎯 Filter Section Design

```
┌───────────────────────────────────────────────────────────────┐
│ STICKY TOP Z-10 | GRADIENT HEADER from-blue-50 to-indigo-50  │
│ ┌─────────────────────────────────────────────────────────┐   │
│ │ 🔍 Advanced Filters          [🔄 Reset Filters]         │   │
│ └─────────────────────────────────────────────────────────┘   │
│                                                                │
│ Grid: 6 columns (responsive)                                  │
│ ┌──────────┬──────────┬──────────┬──────────┬──────────┬──────────┐
│ │📅 From   │📅 To     │👤 User   │🛡️ Role   │📁 Module │⚡ Action │
│ │ [Date]   │ [Date]   │ [Select] │ [Select] │ [Select] │ [Select] │
│ └──────────┴──────────┴──────────┴──────────┴──────────┴──────────┘
│                                                                │
│ Active Filters: (if any)                                      │
│ [Badge] [Badge] [Badge] with X to remove                      │
└───────────────────────────────────────────────────────────────┘
```

## 📋 Table Row Design

### Normal State
```
┌──────────────────────────────────────────────────────────────┐
│ Jan 30, 2024 │ [JD] John │ [admin] │ Candidate │ [create] │ Details... │
│ 10:30:45 AM  │ Doe       │         │    🔗      │          │            │
└──────────────────────────────────────────────────────────────┘
```

### Hover State
```
┌──────────────────────────────────────────────────────────────┐
│ BACKGROUND: bg-blue-50                                        │
│ Jan 30, 2024 │ [JD] John │ [admin] │ Candidate │ [create] │ Details... │ [Details] [📥] │
│ 10:30:45 AM  │ Doe       │         │    🔗      │          │            │  VISIBLE       │
└──────────────────────────────────────────────────────────────┘
```

### Column Specifications

#### Date & Time Column
```
┌─────────────────┐
│ ⏰ Icon         │
│ Jan 30, 2024    │  ← text-sm font-medium
│ 10:30:45 AM     │  ← text-xs text-muted
└─────────────────┘
```

#### User Column
```
┌─────────────────────┐
│ [JD] John Doe       │
│  ↑    ↑             │
│  │    └─ Name       │
│  └─ Avatar Circle   │
│     (gradient bg)   │
│ ID: 17589...        │  ← text-xs text-muted
└─────────────────────┘
```

#### Role Column
```
┌─────────────────┐
│ ┌─────────────┐ │
│ │ 🛡️ admin    │ │  ← Badge with icon
│ └─────────────┘ │
└─────────────────┘
```

#### Module Column
```
┌─────────────────┐
│ Candidate 🔗    │  ← Clickable link (blue)
│ cand-456...     │  ← text-xs text-muted
└─────────────────┘
```

#### Action Column
```
┌─────────────────┐
│ ┌─────────────┐ │
│ │ 🟢 create   │ │  ← Colored badge
│ └─────────────┘ │
└─────────────────┘
```

## 🔍 Side Panel Design

```
┌─────────────────────────────────────────────┐
│ 📜 Full Audit Log Details            [X]    │
│ Complete information about this audit entry │
├─────────────────────────────────────────────┤
│                                              │
│ ╔═══════════════════════════════════════╗  │
│ ║ TIMELINE HEADER (border-l-4 blue)     ║  │
│ ║                                        ║  │
│ ║ January 30, 2024                       ║  │
│ ║ 10:30:45 AM                            ║  │
│ ║                          [create]      ║  │
│ ╚═══════════════════════════════════════╝  │
│                                              │
│ ┌──────────────────────────────────────┐   │
│ │ 👤 User Information                  │   │
│ ├──────────────────────────────────────┤   │
│ │ Name:      John Doe                  │   │
│ │ User ID:   user-123                  │   │
│ │ Role:      [admin]                   │   │
│ │ IP:        192.168.1.100             │   │
│ └──────────────────────────────────────┘   │
│                                              │
│ ┌──────────────────────────────────────┐   │
│ │ ⚡ Activity Information              │   │
│ ├──────────────────────────────────────┤   │
│ │ Module:    candidate                 │   │
│ │ Resource:  cand-456                  │   │
│ │ Action:    [create]                  │   │
│ └──────────────────────────────────────┘   │
│                                              │
│ ┌──────────────────────────────────────┐   │
│ │ → Change Details                     │   │
│ ├──────────────────────────────────────┤   │
│ │ ┌──────────────────────────────────┐ │   │
│ │ │ {                                │ │   │
│ │ │   "firstName": "Jane",           │ │   │
│ │ │   "lastName": "Smith",           │ │   │
│ │ │   "email": "jane@example.com"    │ │   │
│ │ │ }                                │ │   │
│ │ └──────────────────────────────────┘ │   │
│ └──────────────────────────────────────┘   │
│                                              │
│ ┌──────────────────────────────────────┐   │
│ │ 🔧 Technical Details                 │   │
│ ├──────────────────────────────────────┤   │
│ │ User Agent: Mozilla/5.0...           │   │
│ │ Log ID:     audit-001                │   │
│ └──────────────────────────────────────┘   │
│                                              │
│ ┌──────────────────────────────────────┐   │
│ │ [🔗 View Resource] [📥 Export Log]   │   │
│ └──────────────────────────────────────┘   │
└─────────────────────────────────────────────┘
```

## 🎭 Interactive States

### Loading State
```
┌─────────────────────────────────┐
│         ↻ (spinning)             │
│                                  │
│    Loading audit logs...         │
│    text-muted-foreground         │
└─────────────────────────────────┘
```

### Empty State
```
┌─────────────────────────────────┐
│         🔍 (large icon)          │
│                                  │
│    No audit logs found           │
│    text-lg font-medium           │
│                                  │
│    Try adjusting your filters    │
│    text-sm text-muted            │
└─────────────────────────────────┘
```

### Button Styles

#### Primary Button (Export All)
```
┌──────────────────────┐
│ gradient-to-r from-  │
│ blue-600 to-indigo-  │
│ 600 with white text  │
│                      │
│ 📥 Export All        │
│                      │
│ hover: shadow-lg     │
└──────────────────────┘
```

#### Secondary Button (Refresh)
```
┌──────────────────────┐
│ border outline with  │
│ transparent bg       │
│                      │
│ 🔄 Refresh           │
│                      │
│ hover: bg-accent     │
└──────────────────────┘
```

#### Ghost Button (Row Actions)
```
┌──────────────────────┐
│ no border/bg         │
│ opacity-0 normally   │
│                      │
│ 📜 Details           │
│                      │
│ hover: opacity-100   │
│ hover: bg-accent     │
└──────────────────────┘
```

## 📱 Responsive Breakpoints

### Desktop (1024px+)
- 4-column KPI cards
- 6-column filter grid
- Full table width
- Side panel 40% width

### Tablet (768px - 1023px)
- 2-column KPI cards
- 3-column filter grid
- Table with horizontal scroll
- Side panel 50% width

### Mobile (< 768px)
- 1-column KPI cards
- 1-column filter grid (stacked)
- Table full horizontal scroll
- Side panel full width

## 🎨 Typography Scale

```css
Page Title:       text-3xl font-bold
Section Title:    text-lg font-semibold
Card Title:       text-sm font-medium
Body Text:        text-sm
Small Text:       text-xs
Muted Text:       text-muted-foreground
Code/Mono:        font-mono text-xs
```

## ✨ Animation & Transitions

```css
Table Row Hover:     transition-colors (200ms)
Button Hover:        transition-shadow (200ms)
Side Panel Open:     slide-in-from-right (300ms)
Loading Spinner:     animate-spin
Badge Appearance:    fade-in (150ms)
Filter Change:       instant (no animation)
```

## 🎯 Icon Usage

```
📊 - Statistics/Metrics
👤 - User/Profile
🛡️ - Role/Security
📁 - Module/Files
⚡ - Action/Activity
📅 - Calendar/Date
🔍 - Search/Filter
📥 - Download/Export
🔗 - External Link
📜 - History/Logs
🔄 - Refresh/Reload
⏰ - Time/Clock
→ - Arrow/Direction
```

## 🎨 Shadows & Depth

```css
Card Default:    shadow-sm
Card Hover:      shadow-md
Card Active:     shadow-lg
Button:          shadow-sm
Panel:           shadow-xl
Sticky Header:   shadow-lg
```

## 📐 Spacing System

```css
Card Padding:    p-6
Table Cell:      p-4
Button:          px-4 py-2
Gap Between:     gap-4 (1rem)
Section Margin:  space-y-6 (1.5rem)
```

---

**Design System**: Tailwind CSS + shadcn/ui
**Icons**: Lucide React
**Accessibility**: WCAG AA Compliant
**Browser Support**: Modern browsers (Chrome, Firefox, Safari, Edge)
