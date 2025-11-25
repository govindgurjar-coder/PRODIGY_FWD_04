# Design Guidelines: Comillas Negras Chat Application

## Design Approach
**System-Based Approach**: Following modern messaging application patterns (Slack, Discord, Telegram) with Material Design principles for clarity and usability. Focus on information density, quick scanning, and efficient real-time communication.

## Core Layout Structure

### Application Shell
Three-column layout for desktop, collapsible for mobile:
- **Left Sidebar (280px)**: Room list, user search, profile menu
- **Main Chat Area (flexible)**: Message stream, input field
- **Right Panel (320px, toggleable)**: Room details, member list, search

Mobile: Stack vertically with bottom navigation tabs switching between Rooms/Chat/Profile

### Spacing System
Use Tailwind units: **2, 3, 4, 6, 8** for consistent rhythm
- Component padding: p-4
- Section spacing: gap-6, space-y-4
- Tight groups: gap-2, space-y-2
- Large spacing: p-8, gap-8

## Typography

### Font Stack
- **Primary**: Inter (Google Fonts) - Clean, readable for messages
- **Monospace**: JetBrains Mono - For code snippets, timestamps

### Hierarchy
- **Room Names**: text-lg font-semibold
- **Message Sender**: text-sm font-medium
- **Message Text**: text-base font-normal leading-relaxed
- **Timestamps**: text-xs opacity-60
- **Input Fields**: text-base
- **Navigation/Labels**: text-sm font-medium

## Component Library

### Authentication Pages (Login/Register)
- Centered card layout (max-w-md)
- Single column form with generous spacing (space-y-6)
- Full-width input fields with clear labels above
- Primary CTA button at bottom
- Link to alternate action below ("Don't have an account? Register")
- Simple, distraction-free - no hero imagery needed for utility pages

### Room List (Left Sidebar)
- Header with app name and create room button
- Scrollable list of room items
- Each room item: room name, last message preview (text-sm truncate), timestamp, unread badge
- Active room highlighted with subtle indicator
- Search bar at top (sticky)
- User profile dropdown at bottom

### Chat Interface (Main Area)
- **Header**: Room name, member count, room menu (settings, leave)
- **Message Stream**: 
  - Reverse chronological scroll (newest at bottom)
  - Message grouping: same sender within 2 minutes grouped together
  - Own messages: right-aligned, different styling
  - Other messages: left-aligned with avatar
  - Avatar (32px circle) only on first message in group
  - Timestamp on hover or every 5 minutes
  - Date dividers for new days
  - "Load more" button at top for pagination
- **Input Area (fixed bottom)**:
  - Auto-expanding textarea (min-h-12, max-h-32)
  - Attachment button (left), emoji button, send button (right)
  - "User is typing..." indicator above input

### Message Bubbles
- Own messages: max-w-lg ml-auto, rounded corners (slightly different from others)
- Other messages: max-w-lg, rounded corners
- Internal padding: px-4 py-2
- Sender name above (if not grouped)
- Timestamp below right (text-xs)

### User List/Search
- Grid or list view toggle
- User cards: avatar, name, online status dot, "Start Chat" button
- Search input at top with instant filtering
- Online users first, then offline

### Room Creation Modal
- Centered overlay (max-w-lg)
- Form fields: Room name (required), Description (optional), Privacy toggle (Public/Private)
- Member selection for private rooms (multi-select with search)
- Create/Cancel buttons at bottom

### Navigation (Mobile)
Bottom tab bar with icons:
- Rooms (chat bubble icon)
- Search Users (magnifying glass)
- Profile (user icon)

## Interaction Patterns

### Real-time Updates
- New messages: smooth scroll to bottom animation
- Typing indicators: subtle pulsing dots
- Online status: green dot (online), gray dot (offline)
- Unread badges: count in red circle, dismiss on room open

### Forms & Inputs
- Clear focus states (ring-2)
- Inline validation messages below fields
- Error states in subtle red tones
- Success confirmation (toast notifications top-right)

### Loading States
- Skeleton loaders for message history
- Spinner for room creation
- Progressive loading (show older messages as they load)

## Accessibility
- Keyboard navigation: Tab through rooms, Enter to select
- ARIA labels for icon-only buttons
- Focus visible indicators on all interactive elements
- Screen reader announcements for new messages
- Semantic HTML throughout

## Icons
**Heroicons** (CDN): Use outline style for navigation, solid for active states
- send, chat-bubble, magnifying-glass, user, cog, ellipsis-vertical, plus, x-mark

## Responsive Breakpoints
- Mobile: < 768px (single column, bottom tabs)
- Tablet: 768px - 1024px (two columns, collapsible sidebar)
- Desktop: > 1024px (three columns, all visible)

## Animations
Minimal, functional only:
- Message send: quick fade-in (150ms)
- Smooth scroll to new messages (300ms)
- Sidebar toggle: slide transition (200ms)
- No decorative animations - prioritize performance for real-time updates

---

**Key Design Principle**: Clarity and speed over decoration. Every element serves communication efficiency. Dense information presentation with clear hierarchy enables quick scanning and effortless conversation flow.