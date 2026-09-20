# API Monitoring System

Real-time API hit tracking and monitoring with a React dashboard, an Express API, asynchronous event processing, and analytics storage.

## What it includes

- Express API for authentication, client management, hit ingestion, and analytics
- React/Vite dashboard with charts, endpoint rankings, status summaries, and theme support
- PostgreSQL for time-bucketed endpoint metrics
- MongoDB for application and client data
- RabbitMQ for asynchronous API-hit processing
- Docker Compose setup for the API, consumer, databases, RabbitMQ, and pgAdmin

## Architecture

```text
Monitored API
		|
		v
  POST /api/hit  ->  Express API  ->  RabbitMQ  ->  Processor consumer
								 |                              |
								 +---------- MongoDB -----------+
								 +---------- PostgreSQL (analytics)
																		  |
								 React dashboard <--------------+
```

The API runs on port `5000` by default. The dashboard runs on Vite's default port `5173` during development.

## Prerequisites

- Node.js 18 or newer
- npm
- Docker Desktop and Docker Compose for the containerized setup

## Quick start with Docker

1. From the repository root, create a JWT secret in the server directory:

	```powershell
	Set-Location server
	"JWT_SECRET=replace-with-a-long-random-secret" | Set-Content .env
	```

2. Start the backend and infrastructure:

	```powershell
	docker compose up --build
	```

3. Verify the API is healthy:

	```text
	http://localhost:5000/health
	```

4. In another terminal, start the dashboard:

	```powershell
	Set-Location dashboard
	npm install
	npm run dev
	```

	Open `http://localhost:5173`.

To stop the services, run `docker compose down` from the `server` directory. Add `-v` only when you intentionally want to remove the persisted database and RabbitMQ volumes.

## Local development

Start the infrastructure services without the application containers:

```powershell
Set-Location server
docker compose up -d postgres mongo rabbitmq
```

Install dependencies and start the API:

```powershell
npm install
"JWT_SECRET=replace-with-a-long-random-secret" | Set-Content .env
npm run dev
```

In a second server terminal, start the event consumer:

```powershell
npm run processor
```

Start the dashboard in a third terminal:

```powershell
Set-Location dashboard
npm install
npm run dev
```

For a production-style dashboard build, use `npm run build` and `npm run preview` in the `dashboard` directory.

## Configuration

The backend reads these variables from `server/.env`:

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `5000` | API port |
| `NODE_ENV` | `development` | Runtime environment |
| `MONGO_URI` | `mongodb://localhost:27017/api_monitoring` | MongoDB connection string |
| `MONGO_DB_NAME` | `api_monitoring` | MongoDB database name |
| `PG_HOST` | `localhost` | PostgreSQL host |
| `PG_PORT` | `5432` | PostgreSQL port |
| `PG_DATABASE` | `api_monitoring` | PostgreSQL database |
| `PG_USER` | `postgres` | PostgreSQL user |
| `PG_PASSWORD` | `postgres` | PostgreSQL password |
| `RABBITMQ_URL` | `amqp://localhost:5672` | RabbitMQ connection string |
| `RABBITMQ_QUEUE` | `api_hits` | Hit-processing queue |
| `JWT_SECRET` | Development fallback in code | Secret used to sign authentication tokens; set this explicitly |
| `JWT_EXPIRES_IN` | `24h` | Token lifetime |
| `RATE_LIMIT_WINDOW_MS` | `900000` | Rate-limit window |
| `RATE_LIMIT_MAX_REQUESTS` | `1000` | Maximum requests per window and IP |

The dashboard accepts `VITE_API_BASE_URL`. Set it to `http://localhost:5000/api` when the dashboard is running separately from the API. If it is not set, the dashboard uses `/api`.

## API overview

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Service health check |
| `POST` | `/api/auth/login` | Authenticate a user |
| `POST` | `/api/auth/onboard-super-admin` | Onboard the first super administrator |
| `POST` | `/api/auth/register` | Register a user as an authorized administrator |
| `GET` | `/api/auth/profile` | Get the authenticated user's profile |
| `POST` | `/api/hit` | Ingest an API hit for processing |
| `GET` | `/api/analytics/dashboard` | Get dashboard metrics |
| `GET` | `/api/analytics/stats` | Get aggregated statistics |
| `GET` | `/api/clients/current` | Get the current client |
| `GET` | `/api/clients/dashboard` | Get client dashboard data |

Most application routes require authentication. The root endpoint, `GET /`, returns service metadata and the available route groups.

## Project layout

```text
dashboard/       React dashboard and Vite configuration
server/          Express API and background consumer
  src/services/  Auth, client, ingestion, analytics, and processor modules
  src/shared/    Configuration, middleware, models, events, and utilities
  scripts/       PostgreSQL initialization scripts
```

## Operational notes

- Compose persists PostgreSQL, MongoDB, RabbitMQ, and pgAdmin data in named volumes.
- RabbitMQ management UI is available at `http://localhost:15672`.
- pgAdmin is available at `http://localhost:8080`.
- The Compose credentials are development defaults. Change them before using the system outside a local environment.
- Application logs are written to `server/logs` when the Docker API or consumer containers run.

## License

MIT