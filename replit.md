# Overview

EduPlatform is a modern Learning Management System (LMS) built with a full-stack architecture. It provides comprehensive course management, progress tracking, and social features for students and administrators. The platform supports role-based access control, file uploads for course materials, and real-time notifications to enhance the learning experience.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The client-side is built with React and TypeScript, utilizing Vite for development and build tooling. The UI framework is based on shadcn/ui components with Radix UI primitives, providing a consistent and accessible design system. TanStack Query handles client-side state management and server synchronization, while Wouter provides lightweight client-side routing.

**Key Design Decisions:**
- **Component Library**: shadcn/ui chosen for its modern design system and accessibility features
- **State Management**: TanStack Query selected for its excellent caching and synchronization capabilities
- **Routing**: Wouter used instead of React Router for its minimal footprint and simplicity
- **Styling**: Tailwind CSS with CSS custom properties for theming support

## Backend Architecture

The server uses Express.js with TypeScript in ESM module format. The API follows RESTful conventions with comprehensive error handling and request logging middleware. File uploads are handled through Multer with local storage, supporting PDF materials for courses.

**Key Design Decisions:**
- **Framework**: Express.js chosen for its simplicity and extensive middleware ecosystem
- **Module System**: ES modules used throughout for modern JavaScript standards
- **File Handling**: Local file storage with Multer for simplicity and direct control
- **Error Handling**: Centralized error middleware with structured error responses

## Data Architecture

Drizzle ORM provides type-safe database operations with PostgreSQL as the primary database. The schema supports a hierarchical course structure (Course → Semester → Book → Chapter) with user progress tracking and role-based permissions.

**Database Design:**
- **Course Hierarchy**: Four-level structure allowing flexible content organization
- **User Roles**: Enum-based role system (student, teacher, admin) for access control
- **Progress Tracking**: Dedicated user_progress table for learning analytics
- **Session Management**: PostgreSQL-backed session storage for scalability

## Authentication System

Replit's OpenID Connect (OIDC) integration provides secure authentication with automatic user provisioning. Session management uses PostgreSQL storage with configurable TTL and secure cookie settings.

**Security Features:**
- **OIDC Integration**: Leverages Replit's authentication infrastructure
- **Session Security**: HTTP-only, secure cookies with 7-day expiration
- **Auto-provisioning**: Users automatically created on first login
- **Role Management**: Database-driven role assignment with middleware protection

## External Dependencies

### Development Tools
- **Vite**: Frontend build tool and development server
- **TypeScript**: Type safety across the entire stack
- **Drizzle Kit**: Database migration and schema management
- **ESBuild**: Server-side bundling for production builds

### UI and Styling
- **Radix UI**: Accessible component primitives
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library for consistent iconography
- **class-variance-authority**: Type-safe component variants

### Backend Services
- **Neon Database**: PostgreSQL hosting (configured via DATABASE_URL)
- **connect-pg-simple**: PostgreSQL session store adapter
- **Multer**: File upload handling middleware
- **Memoizee**: Function memoization for performance optimization

### State Management
- **TanStack Query**: Server state synchronization
- **React Hook Form**: Form state management with validation
- **Zod**: Runtime type validation and schema definition