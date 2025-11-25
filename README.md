# Chatty - Real-time Chat Application

## Overview

Chatty is a full-stack real-time chat application built with React, Express, Socket.IO, and PostgreSQL. The application enables users to create accounts, join public chat rooms, and communicate in real-time through WebSocket connections. It follows modern messaging application patterns similar to Slack and Discord, with a focus on clean UI/UX and responsive design.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React with TypeScript for type safety and developer experience
- Vite as the build tool and development server for fast hot module replacement
- Wouter for client-side routing instead of React Router for a lighter bundle size

**UI Component System**
- shadcn/ui component library built on Radix UI primitives
- Tailwind CSS for utility-first styling with custom design tokens
- Material Design principles with a three-column layout (sidebar, chat, details panel)
- Mobile-responsive design with collapsible panels and bottom navigation

**State Management**
- TanStack Query (React Query) for server state management, caching, and synchronization
- Context API for authentication state and Socket.IO connection management
- Local state with React hooks for component-level interactions

**Form Handling & Validation**
- React Hook Form for performant form state management
- Zod schemas for runtime validation shared between client and server
- @hookform/resolvers for seamless Zod integration

**Real-time Communication**
- Socket.IO client for bidirectional WebSocket communication
- Automatic reconnection with configurable retry logic
- JWT-based socket authentication passed through connection headers

### Backend Architecture

**Server Framework**
- Express.js for HTTP routing and middleware
- Node.js with ES modules for modern JavaScript features
- Separate development and production entry points for optimized builds

**Real-time Layer**
- Socket.IO server for WebSocket connections
- Room-based message broadcasting for multi-user chat
- Token-based authentication middleware for socket connections

**API Design**
- RESTful endpoints for user authentication, room management, and message history
- JWT middleware protection for authenticated routes
- JSON request/response format with error handling

**Database Layer**
- Drizzle ORM for type-safe database queries and schema management
- Neon PostgreSQL serverless database with WebSocket support
- Migration-based schema versioning through drizzle-kit

**Security & Validation**
- bcrypt for password hashing with configurable salt rounds
- JWT tokens for stateless authentication (7-day expiration)
- XSS sanitization with the xss library for message content
- express-validator for request validation
- CORS configuration for cross-origin requests

### Database Schema

**Users Table**
- UUID primary key with auto-generation
- Email uniqueness constraint for authentication
- Hashed password storage
- Created timestamp tracking

**Rooms Table**
- UUID primary key
- Public/private flag for access control
- Creator reference to users table
- Name and optional description fields

**Messages Table**
- UUID primary key
- Foreign keys to rooms and users (sender)
- Text content field
- Timestamp for message ordering

**Room Members Table**
- Junction table for many-to-many user-room relationships
- Tracks when users joined specific rooms

**Type Safety**
- Zod schemas generated from Drizzle table definitions
- Shared between frontend and backend for consistent validation
- TypeScript types inferred from database schema

### External Dependencies

**Database**
- Neon Serverless PostgreSQL for managed database hosting
- WebSocket connection support for serverless environments

**UI Component Libraries**
- Radix UI for accessible, unstyled component primitives
- Lucide React for consistent icon system
- date-fns for timestamp formatting and relative time display

**Development Tools**
- TypeScript for static type checking across the entire codebase
- ESBuild for production server bundling
- tsx for TypeScript execution in development

**Real-time Infrastructure**
- Socket.IO for WebSocket abstraction with fallbacks
- Automatic reconnection and connection state management

**Styling & Design**
- Tailwind CSS with custom configuration for design system tokens
- PostCSS with autoprefixer for vendor prefix handling
- Google Fonts (Inter and JetBrains Mono) for typography

**Authentication**
- jsonwebtoken for JWT creation and verification
- bcrypt for secure password hashing

**Form & Validation**
- Zod for schema-based validation
- React Hook Form for form state and submission handling