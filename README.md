# Incidence Report Web Application

A comprehensive web application for logging, tracking, and managing hazard observations and incident reports.

## Features

- **Log Hazard Observations** - Record detailed hazard observations with location, time, and date
- **Track Incidences** - View all incidents with pending or closed status
- **Manage Queries** - Auto-manage queries and hazards
- **Auto Elimination** - Automatically eliminate treated/resolved queries
- **Dashboard** - Visual overview of all incidents and their statuses

## Installation

```bash
npm install
npm run db:migrate
npm start
```

## Database Setup

1. Create database: `CREATE DATABASE incidence_app;`
2. Run migrations: `npm run db:migrate`
3. Start server: `npm start`

## Access

Visit `http://localhost:3000` in your browser.
