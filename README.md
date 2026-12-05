# SpringBook

SpringBook is a personal book management Spring Boot application.

## Features

- Personal book library
- Reading status and progress tracking
- Book ratings and reviews
- Reading journal and personal notes
- Custom book collections and reading lists

## Tools

### Backend

- Java 21
- Spring Boot
- Spring Web
- Spring Data JPA / Hibernate
- Spring Security
- OAuth2 Resource Server / JWT
- BCrypt password hashing
- JUnit / Mockito / Spring MockMvc
- PostgreSQL
- Flyway
- Maven

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Axios
- Lucide React
- ESLint

### CI

- GitHub Actions
- Automated Maven build and backend tests
- PostgreSQL service for repository tests

## Architecture

The backend is organized by feature, separating responsibilities into entities, repositories, DTOs, and services.
The frontend is maintained as a separate React application within the same Git repository.

### Project Structure

```text
springbook/
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── src/
│   └── main/
│       ├── java/com/springbook/
│       │   ├── auth/
│       │   ├── book/
│       │   ├── booklist/
│       │   ├── reading/
│       │   ├── user/
│       │   ├── security/
│       │   ├── config/
│       │   ├── exception/
│       │   └── SpringBookApplication.java
│       └── resources/
│           ├── db/migration/
│           └── application.properties
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.ts
│
├── pom.xml
├── mvnw
├── mvnw.cmd
├── .gitignore
└── README.md
```

## Getting Started

_Prerequisites : Java 21, Maven 3.9+, PostgreSQL, Node.js LTS, npm_

Create a PostgreSQL database named `springbook_db`.

Configure your database connection using the following environment variables:

- `DB_URL` (=jdbc:postgresql://localhost:5432/springbook_db)
- `DB_USERNAME` (=postgres)
- `DB_PASSWORD`
- `JWT_SECRET` (generate a 256-bit or longer random secret)

To generate the JWT secret in PowerShell:
```powershell
  $bytes = New-Object byte[] 32
  $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
  $rng.GetBytes($bytes)
  $secret = [Convert]::ToBase64String($bytes)
  $secret
  $rng.Dispose()
```
_Note: JWT needs to be at least 32 bytes because it is signed with the HS256 algorithm._

Compile and run the backend from the root directory:

```bash
mvn compile
mvn spring-boot:run
```

The backend runs at:

[http://localhost:8080](http://localhost:8080)

Flyway manages database migrations automatically when the application starts.

Open a separate terminal to run the frontend:

```bash
cd frontend
npm install
npm run build
```

Create a `.env` file based on `.env.example` for the base URL of the SpringBook API:

```env
VITE_API_URL=http://localhost:8080/api
```

Start the development server:

```bash
npm run dev
```

The frontend development server runs at:

[http://localhost:5173](http://localhost:5173)

_Note: On Windows PowerShell, if npm scripts are blocked by the execution policy, use `npm.cmd` instead of `npm` or run `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`._

_Note: The frontend was created with `npm create vite@latest frontend -- --template react-ts` and configured manually._

## API Documentation

SpringBook exposes a RESTful API that allows clients to manage books, personal libraries, reading progress, reading notes, and custom book collections.

API documentation is available through **Swagger UI** when the backend is running:

- **Swagger UI:** http://localhost:8080/swagger-ui/index.html
- **OpenAPI Specification:** http://localhost:8080/v3/api-docs

### Authentication

SpringBook uses JWT Bearer authentication to protect private resources. 

The JWT is issued upon successful login and must be included in the `Authorization` header of requests to protected endpoints.

```http
Authorization: Bearer <your-token>
```

In Swagger UI, click **Authorize** and enter your token.

### Reading Status Values

The following values are supported:

- `WANT_TO_READ`
- `CURRENTLY_READING`
- `READ`
- `ON_HOLD`
- `DROPPED`

### Note types

The following values are supported:

- `GENERAL`
- `CHAPTER`
- `QUOTE`
- `REFLECTION`

_Note: All protected endpoints require authentication; the backend identifies the current user from the JWT._

## Testing the backend

- Service layer tests: JUnit 5 and Mockito.
- Controller tests: Spring MockMvc.
- Repository tests: Spring Data JPA test support.
- Database integration tests: PostgreSQL.

Run the tests:

```bash
mvn clean test
```

## Continuous Integration

GitHub Actions automatically builds the backend and executes its tests when code is pushed or a pull request is opened.
The CI workflow is located at `.github/workflows/ci.yml`.

## Docker Deployment

SpringBook can also be deployed as a multi-container application using Docker Compose.

The deployment consists of three services:

- **Frontend:** React application served by Nginx.
- **Backend:** Spring Boot REST API.
- **Database:** PostgreSQL with persistent Docker volume storage.

### Architecture

```text
                    Browser
                       |
                       v
                Nginx (Port 80)
                       |
              +--------+--------+
              |                 |
              v                 v
        React Frontend     Spring Boot API
                              (Port 8080)
                                  |
                                  v
                              PostgreSQL
                              (Port 5432)
```

### Build and Start the Application

Create `.env` from `.env.example`, then build all Docker images and start the services:

```bash
docker compose up -d --build
```

Once all containers are running, SpringBook is available at:

| Service         | URL                                           |
|-----------------|-----------------------------------------------|
| React frontend  | `http://localhost`                            |
| Spring Boot API | `http://localhost:8080`                       |
| Swagger UI      | `http://localhost:8080/swagger-ui/index.html` |

## Kubernetes

The application can run using as a multi-component application inside a (local) Kubernetes cluster.

### Architecture

                    Browser
                       |
                       v
              localhost:8081
                       |
                 Port Forward
                       |
                       v
                Frontend Service
                       |
                       v
                React + Nginx
                       |
                  /api requests
                       |
                       v
                 Backend Service
                       |
                       v
                 Spring Boot
                       |
                       v
                PostgreSQL Service
                       |
                       v
                PostgreSQL StatefulSet
                       |
                       v
                PersistentVolumeClaim

### Build and Start the Application

SpringBook is deployed locally using Kubernetes through `kind`.

- Build the Docker images and configure secrets

Load the images into the `kind` cluster:

```bash
kind load docker-image springbook-app:latest springbook-frontend:latest --name springbook-cluster
```

The application expects a Secret named `springbook-secrets` in the `springbook` namespace, containing `DB_PASSWORD` and `JWT_SECRET`.

- Deploy and forward the application

```bash
kubectl apply -f k8s/base/namespace.yaml
kubectl apply -f k8s/base/database/
kubectl apply -f k8s/base/backend/
kubectl apply -f k8s/base/frontend/
kubectl get pods,services,pvc -n springbook
kubectl port-forward -n springbook service/frontend 8081:80
```

- Open `http://localhost:8081`.

Nginx serves the React application and proxies `/api/` requests to the backend Service at `app:8080`.

The PVC requests 2 GiB of storage and mounts it at `/var/lib/postgresql/data`.
