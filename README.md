# ATS - Applicant Tracking System

A comprehensive full-stack Applicant Tracking System built with React and Node.js.

## 🚀 Features

### Core Modules
1. **Job Requisition Management** - Create and manage job openings
2. **Candidate Management** - Track candidate profiles and information
3. **Candidate Mapping** - Match candidates to job requirements
4. **Application Workflow** - Manage application processes and status
5. **Reports & Analytics** - View hiring metrics and insights
6. **Compliance & Audit Trail** - Track all system activities
7. **Administration & Configuration** - User and system management

### Key Features
- **Role-based Authentication** (Admin, HR Manager, Recruiter, Interviewer, Hiring Manager)
- **JWT Token Security**
- **RESTful API Architecture**
- **Real-time Application Pipeline**
- **Comprehensive Audit Logging**
- **Modern React UI with shadcn/ui**
- **Redux Toolkit State Management**

## 🛠️ Technology Stack

### Frontend
- **React**: 18.3.1
- **React Router DOM**: 6.28.0
- **Redux Toolkit**: 2.2.6
- **Axios**: 1.7.9
- **shadcn/ui** with Tailwind CSS 3.4.14
- **Vite** for build tooling

### Backend
- **Node.js**: 20.x
- **Express.js**: 4.19.2
- **JWT Authentication**: jsonwebtoken 9.0.2
- **Validation**: express-validator 7.1.0
- **Password Hashing**: bcryptjs 2.4.3
- **JSON Database** for data storage

### Development Tools
- **Nodemon**: 3.1.0
- **dotenv**: 16.4.5
- **Swagger**: 7.1.0 for API documentation

## 📦 Installation

### Prerequisites
- Node.js 20.x or higher
- npm or yarn

### Backend Setup
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

### Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

## 🔧 Configuration

### Backend Environment Variables
```env
PORT=5000
NODE_ENV=development
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
DB_PATH=./database/db.json
FRONTEND_URL=http://localhost:3000
API_VERSION=v1
```

### Frontend Environment Variables
```env
VITE_API_URL=http://localhost:5000/api/v1
VITE_APP_NAME=ATS - Applicant Tracking System
VITE_APP_VERSION=1.0.0
```

## 🚀 Running the Application

### Development Mode
1. Start the backend server:
   ```bash
   cd backend
   npm run dev
   ```

2. Start the frontend development server:
   ```bash
   cd frontend
   npm run dev
   ```

3. Access the application:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - API Documentation: http://localhost:5000/api-docs

### Production Build
```bash
# Build frontend
cd frontend
npm run build

# Start backend in production
cd backend
npm start
```

## 📚 API Documentation

The API documentation is available at `http://localhost:5000/api-docs` when the backend server is running.

### API Endpoints

#### Authentication
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/register` - User registration
- `GET /api/v1/auth/profile` - Get user profile
- `PUT /api/v1/auth/profile` - Update user profile

#### Jobs
- `GET /api/v1/jobs` - Get all jobs
- `POST /api/v1/jobs` - Create new job
- `GET /api/v1/jobs/:id` - Get job by ID
- `PUT /api/v1/jobs/:id` - Update job
- `DELETE /api/v1/jobs/:id` - Delete job

#### Candidates
- `GET /api/v1/candidates` - Get all candidates
- `POST /api/v1/candidates` - Create new candidate
- `GET /api/v1/candidates/:id` - Get candidate by ID
- `PUT /api/v1/candidates/:id` - Update candidate

#### Applications
- `GET /api/v1/applications` - Get all applications
- `POST /api/v1/applications` - Create new application
- `PUT /api/v1/applications/:id/status` - Update application status

#### Interviews
- `GET /api/v1/interviews` - Get all interviews
- `POST /api/v1/interviews` - Schedule new interview
- `POST /api/v1/interviews/:id/feedback` - Add interview feedback

## 👥 User Roles

### Admin
- Full system access
- User management
- System configuration

### HR Manager
- Job management
- Candidate management
- Application oversight
- Reports access

### Recruiter
- Candidate sourcing
- Application management
- Interview coordination

### Interviewer
- Interview feedback
- Candidate evaluation

### Hiring Manager
- Job approval
- Final hiring decisions
- Team-specific access

## 🔒 Security Features

- **JWT Authentication** with secure token management
- **Role-based Access Control** (RBAC)
- **Password Hashing** using bcryptjs
- **Input Validation** with express-validator
- **Audit Logging** for all user actions
- **CORS Protection**
- **Helmet Security Headers**

## 📊 Default Database Structure

The application uses a JSON database with the following collections:
- `users` - User accounts and profiles
- `jobRequisitions` - Job openings and requirements
- `candidates` - Candidate profiles and information
- `applications` - Job applications and status
- `interviews` - Interview schedules and feedback
- `auditLogs` - System activity logs

## 🔄 Development Workflow

1. **Backend Development**
   - API routes in `/backend/src/routes/`
   - Models in `/backend/src/models/`
   - Middleware in `/backend/src/middleware/`

2. **Frontend Development**
   - Pages in `/frontend/src/pages/`
   - Components in `/frontend/src/components/`
   - Redux slices in `/frontend/src/store/slices/`

3. **Adding New Features**
   - Create backend API endpoints
   - Add Redux actions and reducers
   - Build React components and pages
   - Update routing configuration

## 🐛 Troubleshooting

### Common Issues

1. **Port Already in Use**
   ```bash
   # Kill process on port 5000
   npx kill-port 5000

   # Kill process on port 3000
   npx kill-port 3000
   ```

2. **Database Issues**
   - Check if `/backend/database/db.json` exists
   - Ensure proper file permissions
   - Restart the backend server

3. **Authentication Issues**
   - Verify JWT_SECRET in `.env`
   - Check token expiration
   - Clear browser localStorage

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 🆘 Support

For support and questions, please create an issue in the repository.