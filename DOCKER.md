# Docker Setup Guide

This guide explains how to run the Receipt Viewer application using Docker.

## Quick Start

### Option 1: Build and Run with Docker Compose

1. **Update the `docker-compose.yml` file** with your database connection details:
   ```yaml
   environment:
     - DB_HOST=your-database-service-name  # e.g., postgres-db or IP address
     - DB_PORT=6432
     - DB_NAME=mydatabase
     - DB_USER=user
     - DB_PASSWORD=password
   ```

2. **Build and start the container**:
   ```bash
   docker-compose up -d --build
   ```

3. **Access the application** in your browser at:
   ```
   http://localhost:3001
   ```

### Option 2: Build and Run with Docker Only

1. **Build the Docker image**:
   ```bash
   docker build -t receipt-viewer .
   ```

2. **Run the container**:
   ```bash
   docker run -d \
     -p 3001:3001 \
     -e DB_HOST=your-database-host \
     -e DB_PORT=6432 \
     -e DB_NAME=mydatabase \
     -e DB_USER=user \
     -e DB_PASSWORD=password \
     --name receipt-viewer \
     receipt-viewer
   ```

3. **Access the application** at `http://localhost:3001`

## Adding to Existing Docker Compose

If you already have a `docker-compose.yml` file with your database, add this service to it:

```yaml
services:
  receipt-viewer:
    build: ./path-to-receipt-viewer
    container_name: receipt-viewer
    ports:
      - "3001:3001"
    environment:
      - DB_HOST=your-database-service-name
      - DB_PORT=5432  # or your database port
      - DB_NAME=mydatabase
      - DB_USER=user
      - DB_PASSWORD=password
    depends_on:
      - your-database-service
    networks:
      - your-network
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DB_HOST` | Database host (service name or IP) | localhost |
| `DB_PORT` | Database port | 6432 |
| `DB_NAME` | Database name | mydatabase |
| `DB_USER` | Database user | user |
| `DB_PASSWORD` | Database password | password |
| `PORT` | Application port | 3001 |

## Networking

- The application exposes port **3001** by default
- Make sure your database and this app are on the same Docker network if using service names
- If your database is external (not in Docker), use the host IP address or hostname

## Troubleshooting

### Cannot connect to database
1. Verify database service is running: `docker-compose ps`
2. Check network connectivity: `docker network ls`
3. Ensure database credentials are correct
4. Check logs: `docker-compose logs receipt-viewer`

### Application not accessible
1. Verify port mapping: `docker ps`
2. Check if port 3001 is already in use on your host
3. Check container logs: `docker logs receipt-viewer`

### Build fails
1. Ensure you have a stable internet connection (for npm install)
2. Clear Docker cache: `docker-compose build --no-cache`
3. Check disk space: `docker system df`

## Useful Commands

```bash
# View logs
docker-compose logs -f receipt-viewer

# Restart the application
docker-compose restart receipt-viewer

# Stop the application
docker-compose down

# Rebuild after code changes
docker-compose up -d --build

# Access container shell
docker exec -it receipt-viewer sh
```

## Database Setup

Ensure your PostgreSQL database has the items table:

```sql
CREATE TABLE items (
    id SERIAL PRIMARY KEY,
    item_name VARCHAR(255) NOT NULL,
    purchase_date DATE,
    vendor VARCHAR(255),
    cost DECIMAL(10, 2)
);

-- Reset sequence if needed
SELECT setval('items_id_seq', (SELECT MAX(id) FROM items));
