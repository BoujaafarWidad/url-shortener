# URL Shortener Project Instructions

## Project Overview
A full-stack URL shortener application with React + TypeScript frontend and NestJS + TypeScript backend.

## Tech Stack
- **Frontend**: React + TypeScript + Vite
- **Backend**: NestJS + TypeScript + TypeORM
- **Database**: PostgreSQL
- **Containerization**: Docker + Docker Compose

## Architecture
- Monorepo structure with `frontend/` and `backend/` folders
- RESTful API communication
- CORS enabled for frontend-backend communication
- Rate limiting implemented

## Key Features
- URL shortening with unique short codes
- 302 redirects (not 301)
- Deduplication: one short URL per long URL
- Rate limiting by IP
- Responsive UI with design system

## Development
- Run `docker-compose up` to start all services
- Frontend runs on port 3000
- Backend runs on port 3001
- PostgreSQL on port 5432
