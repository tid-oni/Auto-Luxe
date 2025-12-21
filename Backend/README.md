# LUSION.CARS - C# .NET MVC Backend

A luxury exotic car rental API built with ASP.NET Core 8 MVC and SQLite database.

## Visual Studio Setup

1. Open **Backend/LusionCars.sln** in Visual Studio 2022
2. Build the solution (Ctrl+Shift+B)
3. Press F5 to run with debugging

The application will start on https://localhost:5001 (or http://localhost:5000)

## Project Structure

```
Backend/
├── LusionCars.sln          # Visual Studio Solution
└── LusionCars/
    ├── Controllers/        # API Controllers
    │   └── ContactController.cs
    ├── Models/             # Data Models
    │   └── ContactSubmission.cs
    ├── Data/               # Database Context
    │   ├── ApplicationDbContext.cs
    │   └── lusioncars.db   # SQLite Database
    ├── Services/           # Business Logic
    │   ├── IContactService.cs
    │   └── ContactService.cs
    ├── wwwroot/            # Static React Frontend
    ├── Program.cs          # Application Entry Point
    └── appsettings.json    # Configuration
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/contact | Submit a contact form |
| GET | /api/contact | Get all contact submissions |
| GET | /api/contact/{id} | Get contact by ID |

## Database

Uses SQLite for portability. The database file is located at:
`Backend/LusionCars/Data/lusioncars.db`

No additional database setup required - Entity Framework Core creates the database automatically.

## Frontend

The React frontend is pre-built and served from the `wwwroot` folder.
To rebuild the frontend:
1. Navigate to the `client` folder in the root directory
2. Run `npm run build`
3. Copy `dist/public/*` to `Backend/LusionCars/wwwroot/`

## Technologies

- ASP.NET Core 8 MVC
- Entity Framework Core
- SQLite Database
- React (served as static files)
