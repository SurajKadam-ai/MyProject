# ATS Deployment Guide

This guide covers deployment strategies for the ATS (Applicant Tracking System) application.

## 🏗️ Architecture Overview

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend      │    │   Database      │
│   (React)       │◄──►│   (Node.js)     │◄──►│   (JSON DB)     │
│   Port: 3000    │    │   Port: 5000    │    │   File System   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🚀 Quick Start

### Local Development
```bash
# Install all dependencies
npm run install:all

# Start both frontend and backend
npm run dev

# Or start individually
npm run dev:backend
npm run dev:frontend

# Seed the database with sample data
npm run seed
```

### Access Points
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- API Documentation: http://localhost:5000/api-docs
- Health Check: http://localhost:5000/health

## 🐳 Docker Deployment

### Dockerfile (Backend)
```dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 5000

CMD ["npm", "start"]
```

### Dockerfile (Frontend)
```dockerfile
FROM node:20-alpine as builder

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80
```

### Docker Compose
```yaml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - PORT=5000
      - JWT_SECRET=${JWT_SECRET}
      - DB_PATH=/app/data/db.json
    volumes:
      - ./data:/app/data
    restart: unless-stopped

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend
    restart: unless-stopped
```

## ☁️ Cloud Deployment

### AWS Deployment

#### Using AWS App Runner
1. **Backend (Node.js)**
   ```json
   {
     "version": 1.0,
     "runtime": "nodejs18",
     "build": {
       "commands": {
         "build": [
           "npm install",
           "npm run build"
         ]
       }
     },
     "run": {
       "runtime-version": "18",
       "command": "npm start",
       "environment": [
         {
           "name": "PORT",
           "value": "8080"
         }
       ]
     }
   }
   ```

2. **Frontend (Static)**
   - Deploy to AWS S3 + CloudFront
   - Use AWS Amplify for automatic deployments

#### Using AWS ECS
1. Create ECS cluster
2. Define task definitions for backend and frontend
3. Set up Application Load Balancer
4. Configure auto-scaling

### Heroku Deployment

#### Backend
```bash
# Create Heroku app
heroku create ats-backend

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=your-production-secret

# Deploy
git subtree push --prefix backend heroku main
```

#### Frontend
```bash
# Create Heroku app for frontend
heroku create ats-frontend

# Set buildpack
heroku buildpacks:set heroku/nodejs

# Deploy
git subtree push --prefix frontend heroku main
```

### Digital Ocean App Platform
```yaml
name: ats-application
services:
- name: backend
  source_dir: /backend
  github:
    repo: your-username/ats
    branch: main
  run_command: npm start
  environment_slug: node-js
  instance_count: 1
  instance_size_slug: basic-xxs
  envs:
  - key: NODE_ENV
    value: production
  - key: JWT_SECRET
    value: ${JWT_SECRET}

- name: frontend
  source_dir: /frontend
  github:
    repo: your-username/ats
    branch: main
  build_command: npm run build
  run_command: npx serve -s dist
  environment_slug: node-js
  instance_count: 1
  instance_size_slug: basic-xxs
```

## 🔒 Production Considerations

### Security
- [ ] Change default JWT secret
- [ ] Enable HTTPS/SSL
- [ ] Set up CORS properly
- [ ] Implement rate limiting
- [ ] Use environment variables for secrets
- [ ] Regular security updates

### Performance
- [ ] Enable gzip compression
- [ ] Implement caching strategies
- [ ] Set up CDN for static assets
- [ ] Database optimization
- [ ] Monitor application performance

### Monitoring
- [ ] Set up application logging
- [ ] Implement health checks
- [ ] Configure error tracking (Sentry)
- [ ] Set up uptime monitoring
- [ ] Performance monitoring (New Relic, DataDog)

### Backup & Recovery
- [ ] Database backup strategy
- [ ] File system backups
- [ ] Disaster recovery plan
- [ ] Data retention policies

## 🌍 Environment Variables

### Production Environment Variables

#### Backend
```env
NODE_ENV=production
PORT=5000
JWT_SECRET=your-super-secure-production-secret-at-least-32-characters
JWT_EXPIRES_IN=7d
DB_PATH=/app/data/db.json
FRONTEND_URL=https://your-frontend-domain.com
API_VERSION=v1

# Optional: External services
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your-email@example.com
SMTP_PASS=your-email-password

# Optional: File storage
AWS_ACCESS_KEY_ID=your-aws-key
AWS_SECRET_ACCESS_KEY=your-aws-secret
AWS_BUCKET_NAME=your-s3-bucket
```

#### Frontend
```env
VITE_API_URL=https://your-backend-api.com/api/v1
VITE_APP_NAME=ATS - Applicant Tracking System
VITE_APP_VERSION=1.0.0
VITE_ENVIRONMENT=production
```

## 🔧 Database Migration

### From Development to Production
```bash
# Export development data
cp ./backend/database/db.json ./backup/dev-db-$(date +%Y%m%d).json

# Setup production database
mkdir -p /production/data
cp ./backup/dev-db-$(date +%Y%m%d).json /production/data/db.json
```

### Database Scaling Considerations
When ready to scale beyond JSON file storage:

1. **PostgreSQL Migration**
   - Install `pg` package
   - Update models to use PostgreSQL
   - Create migration scripts

2. **MongoDB Migration**
   - Install `mongoose` package
   - Update models for MongoDB
   - Create data migration scripts

## 📊 Performance Optimization

### Frontend Optimization
- Bundle size analysis with `npm run build`
- Code splitting and lazy loading
- Image optimization
- Service worker for caching

### Backend Optimization
- Database query optimization
- Caching with Redis
- Load balancing
- Connection pooling

## 🚨 Troubleshooting

### Common Issues

1. **CORS Errors**
   ```javascript
   // Update CORS configuration
   app.use(cors({
     origin: process.env.FRONTEND_URL,
     credentials: true
   }));
   ```

2. **Database Permission Issues**
   ```bash
   # Fix file permissions
   chmod 755 /app/data
   chmod 644 /app/data/db.json
   ```

3. **Memory Issues**
   ```bash
   # Increase Node.js memory limit
   node --max-old-space-size=4096 src/server.js
   ```

4. **SSL Certificate Issues**
   ```bash
   # Let's Encrypt with Certbot
   certbot --nginx -d your-domain.com
   ```

## 📈 Scaling Strategy

### Horizontal Scaling
- Load balancer configuration
- Multiple backend instances
- Session management
- Database clustering

### Vertical Scaling
- Server resource monitoring
- Memory optimization
- CPU optimization
- Storage optimization

## 🔄 CI/CD Pipeline

### GitHub Actions Example
```yaml
name: Deploy ATS

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v2
    - uses: actions/setup-node@v2
      with:
        node-version: '20'
    - run: npm ci
    - run: npm test

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v2
    - name: Deploy to production
      run: |
        # Your deployment script here
        echo "Deploying to production..."
```

This guide provides a comprehensive overview of deploying the ATS application across various platforms and environments.