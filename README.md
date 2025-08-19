# Gazing Head

Internal cataloging platform for Kunsthaus Zürich's digitized collection. Gazing Head offers curators and staff a fast, searchable interface to explore, validate, and manage artwork metadata.

## Features

- Fast, searchable interface for artwork metadata
- Tools for curators and staff to explore, validate, and manage the collection
- Integration with Zetcom's API for data access

## Tech Stack

- Node.js
- Next.js
- Mantine UI
- Zetcom API integration

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended)
- [pnpm](https://pnpm.io/) (recommended package manager)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/University-of-London/project-module-apr2025-rtyx.git
   cd project-module-apr2025-rtyx
   ```
2. **Install dependencies:**
   ```bash
   pnpm install
   ```

### Environment Setup

1. Copy the environment file:
   ```bash
   cp env.example .env.local
   ```
2. Update the Zetcom API configuration in `.env.local`:
   ```
   ZETCOM_HOST=https://your-zetcom-instance.com
   ZETCOM_USERNAME=your_username
   ZETCOM_PASSWORD=your_password
   ZETCOM_APPLICATION=your_application_name
   ```

### Running the App

- Start the development server:
  ```bash
  pnpm dev
  ```

## Project Structure

- `app/` — Next.js application files
- `app/api/` — API routes (to be updated for Zetcom integration)
- `app/ui/` — UI components
- `app/lib/` — Utility functions and types

## Contributing

- Issues and contributions are welcome! See [issues](https://github.com/University-of-London/project-module-apr2025-rtyx/issues).

## License

ISC

## Author

Rafael Toledano Illán
