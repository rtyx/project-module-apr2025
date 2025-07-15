# Gazing Head

Internal cataloging platform for Kunsthaus Zürich’s digitized collection. Gazing Head offers curators and staff a fast, searchable interface to explore, validate, and manage artwork metadata.

## Features
- Fast, searchable interface for artwork metadata
- Tools for curators and staff to explore, validate, and manage the collection
- Prisma ORM for database management
- Dockerized PostgreSQL database

## Tech Stack
- Node.js
- Prisma ORM
- PostgreSQL
- Docker & Docker Compose

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)
- [Docker](https://www.docker.com/) & [Docker Compose](https://docs.docker.com/compose/)

### Installation
1. **Clone the repository:**
   ```bash
   git clone https://github.com/University-of-London/project-module-apr2025-rtyx.git
   cd project-module-apr2025-rtyx
   ```
2. **Install dependencies:**
   ```bash
   npm install
   ```

### Database Setup

#### Using Docker Compose
1. Start the PostgreSQL and Prisma containers:
   ```bash
   docker-compose up -d
   ```
2. (Optional) Access the database at `localhost:5432` (user: `postgres`, password: `mysecretpassword`).

#### Local Database (Alternative)
- You can run your own PostgreSQL instance and update the connection string in your environment variables or Prisma config.

### Prisma
- **Generate Prisma client:**
  ```bash
  npm run prisma:generate
  ```
- **Run migrations:**
  ```bash
  npm run prisma:migrate
  ```
- **Open Prisma Studio:**
  ```bash
  npm run prisma:studio
  ```
- **Reset database:**
  ```bash
  npm run prisma:reset
  ```

### Seeding Data
- Seed scripts and data are located in the `prisma/` directory.
- Run the seed script as needed (see `prisma/seed.ts`).

### Running the App
- Start the application:
  ```bash
  npm start
  ```
  (Ensure your database is running and accessible.)

## Project Structure
- `prisma/` — Prisma schema, seed scripts, and data files
- `Dockerfile`, `docker-compose.yml` — Docker setup for database and Prisma
- `package.json` — Project metadata and scripts

## Contributing
- Issues and contributions are welcome! See [issues](https://github.com/University-of-London/project-module-apr2025-rtyx/issues).

## License
ISC

## Author
Rafael Toledano Illán 