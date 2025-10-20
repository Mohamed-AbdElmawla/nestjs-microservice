# Microservices Architecture with NestJS

A microservices architecture built with NestJS, featuring JWT authentication, NATS messaging, and Docker containerization.

## 🏗️ Architecture

- **HTTP API Gateway** - Main entry point (Port 3000)
- **Auth Microservice** - Authentication & JWT tokens
- **Users Microservice** - User data management
- **Payments Microservice** - Payment processing
- **NATS** - Inter-service messaging (Port 4222)
- **MySQL** - Database (Port 3307)

## 🚀 Quick Start

1. **Start all services**
   ```bash
   docker-compose up -d
   ```

2. **Verify services**
   ```bash
   docker-compose ps
   ```

3. **Access API**
   - Gateway: http://localhost:3000
   - NATS: localhost:4222
   - MySQL: localhost:3307

## 📊 API Endpoints

### Authentication
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `GET /auth/profile` - Get profile (protected)
- `POST /auth/logout` - User logout

### Users
- `GET /users/profile` - Current user profile (protected)
- `GET /users/:id` - Get user by ID (protected)

### Payments
- `POST /payments` - Create payment (protected)

## 🔐 Authentication

1. Register/Login via API Gateway
2. Receive JWT token
3. Include token in Authorization header: `Bearer <token>`
4. Access protected endpoints

## 🛠️ Development

### Local Setup
```bash
# Install dependencies
cd http-api-gateway && npm install
cd ../auth-microservice && npm install
cd ../users-microservice && npm install
cd ../payments-microservice && npm install

# Start services individually
npm run start:dev
```

### Environment Variables
```env
JWT_SECRET=your-secret-key
DB_HOST=localhost
DB_PORT=3307
DB_USERNAME=testuser
DB_PASSWORD=rootroot
DB_DATABASE=nestjs_db
NATS_URL=nats://localhost:4222
```

## 🐳 Docker Commands

```bash
# Build and start
docker-compose up --build -d

# View logs
docker-compose logs -f [service-name]

# Stop services
docker-compose down
```

## 📊 API Examples

### Register User
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"test","email":"test@example.com","password":"password123"}'
```

### Login
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

### Access Protected Route
```bash
curl -X GET http://localhost:3000/auth/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 🚨 Troubleshooting

- **Port conflicts**: Ensure ports 3000, 3307, 4222 are free
- **Database issues**: Check MySQL connection
- **NATS issues**: Verify NATS server is running
- **JWT problems**: Ensure JWT_SECRET is consistent

```bash
# Check status
docker-compose ps

# View logs
docker-compose logs --tail=100 [service-name]

# Restart service
docker-compose restart [service-name]
```

---

**Built with NestJS, Docker, and NATS**