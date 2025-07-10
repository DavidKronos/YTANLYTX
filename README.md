# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.



##Project plan:
youtube-analytics-platform/
│
├── services/
│   ├── api-gateway/
│   ├── auth-service/
│   ├── channel-data-service/
│   ├── analytics-engine/
│   ├── visualization-service/
│   ├── notification-service/
│   └── admin-service/
│
├── frontend/
│   └── (React SPA)
│
├── shared/
│   ├── utils/
│   ├── types/
│   └── config/
│
├── infra/
│   ├── docker/
│   ├── k8s/
│   └── scripts/
│
├── docs/
│
├── .env.example
├── docker-compose.yml
├── README.md
└── package.json

Immediate work:
Implement authentication.
Add persistent storage and caching.
Set up an API gateway.
Build admin/notification features.
Harden security and monitoring.


#Current Overview:
Project Purpose - This project is a microservices-based YouTube channel analytics visualizer. It lets users view analytics for YouTube channels through a modern web interface.

Structure
Frontend (Vite + React)

Located in the src folder.
Built with React and Vite for a fast, modern single-page application (SPA).
Handles the user interface and communicates with backend services via API calls.
Backend Microservices (in services)

Each service is in its own folder for modularity and scalability.

Uses Docker for local development and isolation.

Auth Service (auth):

Handles user authentication (login, signup, etc.).
Has its own Dockerfile, index.js, and package.json.
Channel Data Service (channel-data):

Fetches and processes YouTube channel analytics data.
Contains source code (src), tests (tests/), and config files.
Also has its own Dockerfile.
Configuration & Orchestration

docker-compose.yml: Orchestrates running all services together using Docker.
Each service has its own Dockerfile for containerization.
Other Files

README.md: Project documentation.
package.json, vite.config.js, etc.: Project and build configuration for the frontend.
public: Static assets for the frontend.
How It Works
The user interacts with the React frontend.
The frontend makes API requests to backend microservices (auth, channel data, etc.).
Each microservice runs independently (in Docker containers), handling its own logic.
Data is fetched, processed, and sent back to the frontend for visualization.
Key Points
Modular: Each backend service is independent and can be scaled or updated separately.
Modern: Uses Vite and React for the frontend, Node.js for backend services.
Dockerized: Easy to run locally or deploy using Docker and Docker Compose.
Let me know if you want a deeper dive into any specific part!
