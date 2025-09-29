# CLAUDE.md - ATS Applicant Tracking System

## Project Overview
This is a full-stack Applicant Tracking System (ATS) built with React frontend and Node.js backend, designed for managing job requisitions, candidates, applications, and hiring workflows.

## Project Structure
```
Hkthon_ATS/
├── backend/                 # Node.js/Express API server
│   ├── src/
│   │   ├── config/         # Database and Swagger configuration
│   │   ├── middleware/     # Auth, validation, error handling
│   │   ├── models/         # Data models (Application, Candidate, etc.)
│   │   ├── routes/         # API route handlers
│   │   └── server.js       # Main server file
│   ├── database/           # JSON database storage
│   ├── scripts/            # Database seeding scripts
│   └── package.json        # Backend dependencies
├── frontend/               # React application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── lib/            # Utility functions
│   │   └── main.jsx        # App entry point
│   ├── public/             # Static assets
│   └── package.json        # Frontend dependencies
└── package.json            # Root package scripts
```

## Technology Stack

### Backend
- **Framework**: Express.js 4.19.2
- **Authentication**: JWT (jsonwebtoken 9.0.2)
- **Validation**: express-validator 7.1.0, joi 17.13.3
- **Security**: bcryptjs 2.4.3, helmet, cors
- **Documentation**: Swagger UI Express
- **Database**: JSON file-based storage
- **Development**: nodemon 3.1.0

### Frontend
- **Framework**: React 18.3.1
- **Routing**: React Router DOM 6.28.0
- **State Management**: Redux Toolkit 2.2.6
- **HTTP Client**: Axios 1.7.9
- **UI Components**: shadcn/ui with Radix UI primitives
- **Styling**: Tailwind CSS 3.4.14
- **Forms**: React Hook Form 7.52.2 with Zod validation
- **Build Tool**: Vite 5.3.4
- **Icons**: Lucide React

## Development Commands

### Installation
```bash
# Install all dependencies
npm run install:all

# Install backend only
npm run install:backend

# Install frontend only
npm run install:frontend
```

### Development
```bash
# Run both frontend and backend concurrently
npm run dev

# Run backend only (port 5000)
npm run dev:backend

# Run frontend only (port 3000)
npm run dev:frontend
```

### Production
```bash
# Build frontend for production
npm run build

# Start backend in production mode
npm start

# Seed database with sample data
npm run seed
```

### Testing & Linting
```bash
# Frontend linting
cd frontend && npm run lint
cd frontend && npm run lint:fix

# Tests (placeholder - not implemented yet)
npm test
```

## Key Features
- Role-based authentication (Admin, HR Manager, Recruiter, Interviewer, Hiring Manager)
- Job requisition management
- Candidate tracking and management
- Application workflow with status updates
- Interview scheduling and feedback
- Reports and analytics dashboard
- Comprehensive audit logging
- Modern responsive UI with shadcn/ui components

## Environment Configuration

### Backend (.env)
```env
PORT=5000
NODE_ENV=development
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
DB_PATH=./database/db.json
FRONTEND_URL=http://localhost:3000
API_VERSION=v1
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000/api/v1
VITE_APP_NAME=ATS - Applicant Tracking System
VITE_APP_VERSION=1.0.0
```

## API Documentation
- Available at: http://localhost:5000/api-docs
- Main API base: http://localhost:5000/api/v1
- Authentication required for most endpoints

## Database
- JSON file-based storage in `backend/database/db.json`
- Collections: users, jobRequisitions, candidates, applications, interviews, auditLogs
- No migrations needed - file-based approach

## Port Configuration
- **Frontend**: http://localhost:3000 (Vite dev server) - FIXED PORT
- **Backend**: http://localhost:5000 (Express server) - FIXED PORT
- **API Documentation**: http://localhost:5000/api-docs
- **Health Check**: http://localhost:5000/health

### Port Management
- Ports are now configured to be consistent and not auto-increment
- Frontend uses `strictPort: true` in Vite config to prevent port changes
- Backend explicitly sets PORT=5000 in package.json scripts
- Use `npx kill-port 3000 5000` to clean up ports if needed
- Quick start script available: `start-dev.bat`

## Node.js Requirements
- Node.js >= 20.0.0 (specified in engines)
- Uses ES modules in frontend (type: "module")
- CommonJS in backend

## Development Notes
- Concurrently used to run both servers in development
- Hot reload enabled for both frontend (Vite) and backend (nodemon)
- Modern React patterns with functional components and hooks
- Redux Toolkit for predictable state management
- Comprehensive form validation with Zod schemas
- TypeScript definitions available for React components