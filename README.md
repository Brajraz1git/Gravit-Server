# Event Booking Platform – Backend Server

A robust Node.js backend API for managing event bookings, featuring real-time seat updates, JWT-based authentication, and a MySQL relational database layer.

## 🚀 Features

- **RESTful API** – Structured, predictable, and well-documented HTTP endpoints for all core resources.
- **JWT Authentication** – Secure stateless authentication and authorization using JSON Web Tokens.
- **Role-based Access Control** – Granular permissions for admin and standard users.
- **Real-time Updates** – Socket.IO-powered live seat availability and status updates.
- **Database Transactions** – ACID-compliant booking operations to prevent race conditions and overbooking.
- **Automatic Table Creation** – Database schema is provisioned automatically on first run.
- **Centralized Error Handling** – Consistent validation and error responses across the API.
- **CORS Support** – Configurable cross-origin resource sharing for secure frontend integration.

## 📋 Prerequisites

- Node.js (v18 or later)  
- MySQL (v8 or later)  
- npm or yarn as the package manager  

## 🛠️ Installation

### 1. Install dependencies

```bash
npm install
```

### 2. Database setup

Create the MySQL database:

```sql
CREATE DATABASE event_booking CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 3. Environment configuration

Create a `.env` file in the project root:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=event_booking

# Server Configuration
PORT=5000

# JWT Secret (change in production)
JWT_SECRET=your_super_secret_jwt_key_here_change_in_production

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173
```

**Production example:**

```env
DB_HOST=your-production-db-host
DB_PORT=3306
DB_USER=your-production-db-user
DB_PASSWORD=your-production-db-password
DB_NAME=event_booking

PORT=5000

JWT_SECRET=use-a-strong-random-secret-key-at-least-32-characters-long

FRONTEND_URL=https://your-frontend-domain.com
```

### 4. Initialize database

Tables are created automatically on first application start, or you can run:

```bash
# Initialize database tables
node scripts/initDb.js

# Test database connection
node scripts/test-db-connection.js
```

## 🚀 Running the server

### Development mode

```bash
npm start
```

The server runs at `http://localhost:5000`.

### Production mode

```bash
NODE_ENV=production npm start
```

## 📁 Project structure

```text
GravitInfo_server/
├── config/
│   ├── db.js                     # Database connection
│   └── createTablesAuto.js       # Auto-table creation
├── controllers/
│   ├── authController.js         # Authentication logic
│   ├── eventController.js        # Event CRUD operations
│   └── bookingController.js      # Booking management
├── middleware/
│   ├── authMiddleware.js         # JWT verification
│   ├── roleMiddleware.js         # Role-based access
│   └── bookingMiddleware.js      # Booking validation
├── routes/
│   ├── authRoutes.js             # Auth endpoints
│   ├── eventRoutes.js            # Event endpoints
│   └── bookingRoutes.js          # Booking endpoints
├── scripts/
│   ├── initDb.js                 # Database initialization
│   └── test-db-connection.js     # Connection test
├── database/
│   ├── event_booking.sql         # Database schema
│   └── migration_add_seats.sql   # Database migrations
├── .env                          # Environment variables
├── server.js                     # Application entry point
└── package.json                  # Dependencies
```

## 🔌 API endpoints

### Authentication

#### Register user

```http
POST /api/auth/register
Content-Type: application/json
```

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "user"  // or "admin"
}
```

#### Login

```http
POST /api/auth/login
Content-Type: application/json
```

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

### Events

#### Get all events

```http
GET /api/events
```

#### Get event by ID

```http
GET /api/events/:id
```

#### Create event (admin only)

```http
POST /api/events
Authorization: Bearer <token>
Content-Type: application/json
```

```json
{
  "title": "Concert Night",
  "description": "Amazing live concert",
  "location": "City Arena",
  "date": "2025-12-31T20:00:00",
  "totalSeats": 500,
  "price": 1500,
  "image": "https://example.com/image.jpg"
}
```

#### Update event (admin only)

```http
PUT /api/events/:id
Authorization: Bearer <token>
Content-Type: application/json
```

```json
{
  "title": "Updated Title",
  "price": 1000
}
```

#### Delete event (admin only)

```http
DELETE /api/events/:id
Authorization: Bearer <token>
```

### Bookings

#### Create booking

```http
POST /api/bookings
Authorization: Bearer <token>
Content-Type: application/json
```

```json
{
  "eventId": 1,
  "quantity": 2,
  "totalAmount": 1000,
  "name": "John Doe",
  "email": "john@example.com",
  "mobile": "1234567890"
}
```

#### Get user bookings

```http
GET /api/bookings/user/:userId
Authorization: Bearer <token>
```

#### Get all bookings (admin only)

```http
GET /api/bookings
Authorization: Bearer <token>
```

## 🗄️ Database schema

### `users` table

```sql
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('user', 'admin') DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### `events` table

```sql
CREATE TABLE events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  location VARCHAR(255) NOT NULL,
  date DATETIME NOT NULL,
  total_seats INT NOT NULL,
  available_seats INT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  img TEXT,
  status ENUM('active', 'closed') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### `bookings` table

```sql
CREATE TABLE bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  event_id INT NOT NULL,
  user_id INT NOT NULL,
  name VARCHAR(255),
  email VARCHAR(255),
  mobile VARCHAR(20),
  quantity INT NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  status VARCHAR(50) DEFAULT 'confirmed',
  booking_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (event_id) REFERENCES events(id),
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

## 🔐 Authentication & authorization

### JWT token

- Token issued on successful login.  
- Default token lifetime: 24 hours.  
- Include the token in the `Authorization` header as `Bearer <token>`.

### Roles

**User role:**

- View events.  
- Create bookings for their own account.  
- View their own bookings.  

**Admin role:**

- All user capabilities.  
- Create, update, and delete events.  
- View all bookings.  
- Manage event status.  

## 🔌 Socket.IO events

### Client events

#### Join event room

```javascript
socket.emit('joinEvent', eventId);
```

#### Lock seat

```javascript
socket.emit('lockSeat', {
  eventId: 1,
  seatIndex: 5,
  userId: 'user123'
});
```

#### Unlock seat

```javascript
socket.emit('unlockSeat', {
  eventId: 1,
  seatIndex: 5,
  userId: 'user123'
});
```

### Server events

#### Locked seats snapshot

```javascript
socket.on('lockedSeats', (seats) => {
  // { "5": "user123", "10": "user456" }
});
```

#### Seat locked

```javascript
socket.on('seatLocked', ({ seatIndex, userId }) => {
  // Seat locked by user
});
```

#### Seat unlocked

```javascript
socket.on('seatUnlocked', ({ seatIndex }) => {
  // Seat released
});
```

## 🔧 Configuration

### CORS configuration

In `server.js`, configure allowed origins:

```javascript
const allowedOrigins = [
  "http://localhost:5173",
  "https://your-frontend-domain.com"
];
```

### Socket.IO configuration

Seat lock expiration (default 5 minutes):

```javascript
const LOCK_EXPIRY_TIME = 5 * 60 * 1000; // milliseconds
```

## 🐛 Troubleshooting

### Database connection issues

**Error: ER_ACCESS_DENIED_ERROR**

```bash
# Check MySQL credentials in .env
# Verify user has database access
GRANT ALL PRIVILEGES ON event_booking.* TO 'your_user'@'localhost';
FLUSH PRIVILEGES;
```

**Error: ER_BAD_DB_ERROR**

```bash
# Database doesn't exist, create it
mysql -u root -p
CREATE DATABASE event_booking;
```

### Port already in use

```bash
# Find process using port 5000
netstat -ano | findstr :5000

# Kill the process (Windows)
taskkill /PID <process_id> /F

# Or change PORT in .env
PORT=5001
```

### JWT issues

**Token expired:**

- Tokens are valid for 24 hours.  
- Users must log in again after expiration.  
- Ensure `JWT_SECRET` is unchanged between restarts.  

**Invalid token:**

- Confirm the token is provided in the `Authorization` header.  
- Required format: `Bearer <token>`.  
- Ensure the token has not been altered.  

## 🎯 Available scripts

```bash
# Start server
npm start

# Initialize database
node scripts/initDb.js

# Test database connection
node scripts/test-db-connection.js

# Add seats column (migration)
node scripts/add_seats_column.js
```

## 📦 Dependencies

### Production dependencies

- **express** (5.1.0) – Web application framework for building REST APIs.[5]
- **mysql2** (3.15.3) – MySQL client with Promise support.[5]
- **jsonwebtoken** (9.0.2) – JWT creation and verification.[2]
- **bcryptjs** (3.0.3) – Password hashing and comparison.[2]
- **socket.io** (4.8.1) – Real-time bidirectional communication.[4]
- **cors** (2.8.5) – CORS middleware for Express.[5]
- **dotenv** (16.4.7) – Environment variable loader.[5]

## 🚀 Deployment

### Railway / Render

1. Configure environment variables in the platform dashboard.  
2. Connect the GitHub repository.  
3. Set build command: `npm install`.  
4. Set start command: `npm start`.  
5. Attach or configure a MySQL database service.  

### Traditional VPS

```bash
# Install Node.js and MySQL
# Clone repository
git clone <repo-url>
cd GravitInfo_server

# Install dependencies
npm install

# Configure .env file
nano .env

# Install PM2 for process management
npm install -g pm2

# Start server with PM2
pm2 start server.js --name event-booking-api
pm2 save
pm2 startup
```

### Docker

```dockerfile
FROM node:18
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

## 🔒 Security best practices

- Change `JWT_SECRET` in production to a strong random value.[2]
- Use strong, unique database passwords.[1]
- Serve the API over HTTPS in production.[6]
- Implement rate limiting to mitigate abuse.[6]
- Validate and sanitize all incoming input.[7]
- Use prepared statements for all database queries (already implemented).[1]
- Keep dependencies up to date.[6]
- Store secrets and configuration in environment variables.[2]
- Enable database SSL where supported.[6]
- Enable structured request and error logging.[6]

## 📊 Performance tips

- Use database connection pooling (configured).[5]
- Cache frequently accessed, read-heavy data where appropriate.[8]
- Add indexes to foreign keys and high-traffic columns.[8]
- Wrap critical flows in database transactions.[1]
- Monitor slow queries and optimize them iteratively.[8]
- Implement pagination for endpoints returning large lists.[8]

## 🧪 Testing

### Manual testing with curl

```bash
# Register user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@test.com","password":"test123","role":"user"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test123"}'

# Get events
curl http://localhost:5000/api/events
```

## 📄 License

Copyright (c) Gravit InfoSystem.  
All rights reserved.

## 🆘 Support

If you run into issues:

- Re-check database connectivity and credentials.  
- Inspect server logs for stack traces and error messages.  
- Verify all required environment variables are set.  
- Refer to the API documentation.  
- Exercise endpoints via Postman or curl.  

## 🔗 Related documentation

- [Frontend Setup](../Frontend/README.md)  
- [API Documentation](./API_DOCUMENTATION.md)  
- [Main Project README](../README.md)
