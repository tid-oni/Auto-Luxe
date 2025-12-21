# LUSION.CARS - Luxury Exotic Car Rental Website

## Overview

A premium luxury exotic car rental website with high-end WebGL effects and animations. Dual backend support: Node.js/Express on Replit and C# .NET MVC for Visual Studio.

## Project Architecture

### Frontend (React)
- Location: `client/`
- React with TypeScript
- Three.js / React Three Fiber for 3D effects
- Framer Motion for animations
- Tailwind CSS for styling
- Wouter for routing

#### Component Structure
```
client/src/components/
├── 3d/          # WebGL/Three.js 3D effects (ParticleField, ChromeShader)
├── effects/     # Animation effects:
│   ├── GlitchText      - Random character glitch animations
│   ├── GradientBlob    - Animated gradient mesh backgrounds
│   ├── ImageReveal     - Dramatic scroll-triggered image reveals
│   ├── Magnetic        - Magnetic hover attraction effect
│   ├── MorphingText    - Word cycling with blur transitions
│   ├── ParallaxCard    - 3D tilt with glare effect on hover
│   ├── RevealText      - Scroll-based text reveal
│   ├── ScrollVelocity  - Velocity-based scroll marquee
│   └── SplitText       - Character-by-character stagger animations
├── layout/      # Layout components (Navbar, Preloader, CustomCursor)
├── sections/    # Page sections (Hero, About, CarShowcase, Contact)
└── ui/          # UI primitives (button, input, dialog)
```

#### Performance Notes
- Custom cursor and heavy effects skip rendering on touch devices (pointer: coarse)
- Effects respect prefers-reduced-motion user preference
- WebGL canvas disabled when not supported or on mobile

### Backend (Node.js - Replit)
- Location: `server/`
- Express.js with TypeScript
- PostgreSQL with Drizzle ORM
- Token-based admin authentication

### Backend (C# .NET MVC - Visual Studio)
- Location: `Backend/LusionCars/`
- ASP.NET Core 8 MVC
- Entity Framework Core with SQLite
- Solution file: `Backend/LusionCars.sln`

## Database

### Replit (PostgreSQL)
- Uses DATABASE_URL environment variable

### Visual Studio (SQLite)
- Location: `Backend/LusionCars/Data/lusioncars.db`

### Tables
- `ContactSubmissions` - Stores contact form submissions
- `Cars` - Vehicle fleet management

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/cars | No | Get all cars |
| GET | /api/cars/featured | No | Get featured cars |
| GET | /api/cars/{id} | No | Get car by ID |
| POST | /api/cars | Yes | Create car |
| PUT | /api/cars/{id} | Yes | Update car |
| DELETE | /api/cars/{id} | Yes | Delete car |
| POST | /api/admin/login | No | Admin login |
| POST | /api/admin/logout | Yes | Admin logout |
| GET | /api/admin/verify | Yes | Verify token |
| POST | /api/contact | No | Submit contact form |

## Admin Panel

Access at `/admin` route. Default credentials:
- Username: `admin`
- Password: `admin123`

**Security:** Change credentials in:
- Replit: Set `ADMIN_USERNAME` and `ADMIN_PASSWORD` environment variables
- VS: Update `Admin` section in `appsettings.json`

## Visual Studio Setup

1. Open `Backend/LusionCars.sln` in Visual Studio 2022
2. Delete `Data/lusioncars.db` to recreate with new schema
3. Build the solution
4. Press F5 to run

## Recent Changes

- 2025-12-21: Added Lusion-inspired visual effects (GlitchText, GradientBlob, ImageReveal, MorphingText, ScrollVelocity, SplitText)
- 2025-12-21: Enhanced CustomCursor with smooth glow trail, mobile detection
- 2025-12-21: Enhanced ParallaxCard with glare effect and 3D tilt
- 2025-12-21: Optimized Hero with MotionValue-based mouse parallax
- 2025-12-21: Cleaned up and reorganized frontend component structure
- 2025-12-21: Removed unused UI and 3D components
- 2025-12-21: Added admin panel with car management to C# backend
- 2025-12-21: Added token-based authentication
- 2025-12-21: Added Cars table and CRUD operations
