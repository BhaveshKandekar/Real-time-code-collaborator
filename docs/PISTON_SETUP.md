# Piston Self-Hosting Setup Guide

As of February 2026, the public Piston API is restricted. This project now supports running your own local code execution engine using Piston and Docker.

## Prerequisites

1.  **Docker Desktop**: Ensure Docker is installed and running on your system. [Download Docker](https://www.docker.com/products/docker-desktop/)

## Setup Steps

### 1. Start the Piston Container
Open your terminal and run the following command to start a local Piston instance on port 2000 (using the GitHub Container Registry):

```bash
docker run -d -p 2000:2000 --name codesync-piston ghcr.io/engineer-man/piston:latest
```

> [!NOTE]
> If you get a "pull access denied" error, try running `docker pull ghcr.io/engineer-man/piston:latest` first. If it persists, ensure you are not logged into a Docker Hub account that lacks access, or try logging in to GHCR as described in the Troubleshooting section.

### 2. Install Runtimes (Optional but Recommended)
By default, the container might not have all languages installed. You can install specific runtimes using the Piston documentation or by running:

```bash
docker exec -it codesync-piston piston pkg install nodejs python cpp java go
```

### 3. Update Environment Variables
In your `collab-editor/.env` file, ensure the following variable is set:

```env
PISTON_URL=http://localhost:2000/api/v2/piston
```

## Troubleshooting

- **Connection Error**: Ensure Docker is running and the container `codesync-piston` is started.
- **Language not found**: Ensure you have installed the language package inside the container using the `piston pkg install` command mentioned above.
- **Port Conflict**: If port 2000 is already in use, change it in the `docker run` command (e.g., `-p 2001:2000`) and update your `.env` accordingly.
