# Terrain Video Maker

## Overview

This is a web application for creating professional 3D terrain promotional videos using CesiumJS. Users can input coordinates (latitude/longitude) and generate 360° rotating aerial videos of terrain locations. The application captures real-time 3D terrain visualization as WebM video and provides optional conversion to MP4 format with text overlays using FFmpeg.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React + TypeScript**: Modern component-based UI built with React 18 and TypeScript for type safety
- **Vite Build System**: Fast development server and optimized production builds
- **Tailwind CSS + shadcn/ui**: Utility-first CSS framework with pre-built accessible components
- **Wouter Router**: Lightweight client-side routing solution
- **TanStack Query**: Server state management and caching for API interactions

### Backend Architecture
- **Express.js Server**: RESTful API server handling video processing endpoints
- **File Upload Processing**: Formidable for handling multipart file uploads
- **Video Processing Pipeline**: FFmpeg integration for WebM to MP4 conversion with text overlays
- **Memory Storage**: Simple in-memory storage for user data (easily replaceable with database)

### 3D Visualization Engine
- **CesiumJS Integration**: Advanced 3D globe and terrain visualization
- **Static Asset Management**: Cesium assets copied to `/public/cesium` directory during build
- **Ion Token Support**: Optional Cesium Ion integration for enhanced terrain data
- **Canvas Recording**: MediaRecorder API for capturing 3D canvas as WebM video

### Video Generation Workflow
1. **Coordinate Input**: User specifies latitude, longitude, camera range, and pitch
2. **3D Scene Setup**: CesiumJS loads terrain data and positions camera
3. **360° Animation**: Automated camera orbit animation around target coordinates
4. **Real-time Recording**: Canvas content captured as WebM video stream
5. **Format Conversion**: Optional FFmpeg processing to convert WebM to MP4 with overlays

### Database Layer
- **Drizzle ORM**: Type-safe database toolkit configured for PostgreSQL
- **Schema Definition**: User management schema with username/password authentication
- **Migration System**: Structured database versioning in `/migrations` directory

### Development Tooling
- **TypeScript Configuration**: Strict type checking with path aliases for clean imports
- **PostCSS Pipeline**: CSS processing with Tailwind and Autoprefixer
- **Build Scripts**: Automated Cesium asset copying and production optimization

## External Dependencies

### Core 3D Engine
- **CesiumJS**: 3D globe visualization and terrain rendering
- **Cesium Ion** (optional): Enhanced terrain and imagery data service

### Video Processing
- **FFmpeg Static**: Self-contained FFmpeg binary for server-side video processing
- **Fluent FFmpeg**: Node.js wrapper for FFmpeg command execution
- **MediaRecorder API**: Browser-native video recording from canvas elements

### Database & Storage
- **PostgreSQL**: Primary database for user data and application state
- **Neon Database**: Serverless PostgreSQL hosting solution
- **Drizzle Kit**: Database migration and schema management tools

### UI Framework
- **Radix UI Primitives**: Headless accessible component library
- **Lucide React**: Consistent icon system
- **Class Variance Authority**: Type-safe CSS class composition

### Development Infrastructure
- **Replit Integration**: Development environment optimization and error reporting
- **Vite Plugins**: Hot reload, error overlays, and development tooling
- **Font Awesome**: Additional icon resources for UI enhancement