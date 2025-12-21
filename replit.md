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
- Recharts for statistics graphs

#### Component Structure
```
client/src/components/
├── 3d/          # WebGL/Three.js 3D effects
├── effects/     # Animation effects (Magnetic, RevealText, ParallaxCard, AuthModal)
├── layout/      # Layout components (Navbar, Preloader, CustomCursor)
├── sections/    # Page sections (Hero, About, CarShowcase, Contact)
└── ui/          # UI primitives (button, input, dialog)
```

### Backend (Node.js - Replit)
- Location: `server/`
- Express.js with TypeScript
- PostgreSQL with Drizzle ORM
- Token-based admin authentication
- Email/password user authentication with bcrypt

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
- `cars` - Vehicle fleet management
- `reservations` - Car reservations with status (pending/accepted/rejected)
- `contact_submissions` - Contact messages with status (pending/accepted/rejected)
- `users` - User accounts with email/password auth
- `sessions` - User sessions

## API Endpoints

### Public
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/cars | Get all cars |
| GET | /api/cars/featured | Get featured cars |
| GET | /api/cars/:id | Get car by ID |

### User Protected
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/auth/user | Get current user |
| POST | /api/auth/signup | Create new account |
| POST | /api/auth/login | Login with email/password |
| POST | /api/auth/logout | Logout current user |
| POST | /api/contact | Submit contact form |
| GET | /api/reservations | Get user's reservations |
| POST | /api/reservations | Create reservation |

### Admin Protected
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/admin/login | Admin login |
| POST | /api/admin/logout | Admin logout |
| GET | /api/admin/verify | Verify token |
| POST | /api/cars | Create car |
| PUT | /api/cars/:id | Update car |
| DELETE | /api/cars/:id | Delete car |
| GET | /api/admin/contacts | Get all contact messages |
| PATCH | /api/admin/contacts/:id | Accept/reject contact |
| GET | /api/admin/reservations | Get all reservations |
| PATCH | /api/admin/reservations/:id | Accept/reject reservation |
| GET | /api/admin/stats | Get rental statistics |

## Authentication

Two authentication systems:
- **Admin Auth**: Token-based authentication for the `/admin` panel
- **User Auth**: Email/password authentication for customers

### Wave Button
The circular wave button in the navbar:
- When logged out: Shows wave animation, opens auth modal
- When logged in: Shows user initial, opens user profile

## Admin Panel

Access at `/admin` route. Default credentials:
- Username: `admin`
- Password: `admin123`

### Admin Features
1. **Fleet Management**: Full CRUD for cars (create, edit, delete)
2. **Messages**: View and accept/reject contact submissions
3. **Reservations**: View and accept/reject car reservations
4. **Statistics**: Bar chart showing most rented cars

**Security:** Change credentials in:
- Replit: Set `ADMIN_USERNAME` and `ADMIN_PASSWORD` environment variables
- VS: Update `Admin` section in `appsettings.json`

## User Profile

When logged in, clicking the wave button opens the user profile showing:
- User info (name, email)
- List of reservations with status (pending/accepted/rejected)
- Next steps info for approved reservations

Actual rental process (papers, payment) continues outside the website via email or phone.

## Visual Studio Setup

1. Open `Backend/LusionCars.sln` in Visual Studio 2022
2. Delete `Data/lusioncars.db` to recreate with new schema
3. Build the solution
4. Press F5 to run

## Recent Changes

- 2025-12-21: Added admin reply feature for contact messages
- 2025-12-21: Added Messages section in user profile showing admin replies
- 2025-12-21: Removed Create Reservation from messages (now use reply instead)
- 2025-12-21: Added admin panel with Fleet, Messages, Reservations, Statistics tabs
- 2025-12-21: Added user profile modal with reservations list
- 2025-12-21: Added accept/reject functionality for contacts and reservations
- 2025-12-21: Added statistics chart with most rented cars
- 2025-12-21: Wave button now opens profile when logged in
- 2025-12-21: Added email/password authentication with signup/login
