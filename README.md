# 💬 LoopChat: Real-Time Microservices Chat Application

LoopChat is a production-grade, real-time messaging application designed with a robust **Microservices Architecture**. It leverages **Next.js 15** for a modern frontend experience and decomposes backend duties into specialized services for User Profile Management, SMTP Mail dispatching, and Real-Time Socket Connections.

---

## 🏗️ System Architecture

LoopChat relies on decoupled microservices that communicate asynchronously using **RabbitMQ** for message queues and synchronously over **HTTP/REST** or **WebSockets (Socket.io)**.

```mermaid
graph TD
    Client[Next.js 15 Client App] <-->|HTTP & WebSockets| ChatService[Chat Service :5002]
    Client <-->|HTTP / REST| UserService[User Service :5000]
    
    UserService -->|Read/Write| MongoDB_User[(MongoDB: User Data)]
    UserService -->|Cache OTP & Rate Limit| Redis[(Redis Cache)]
    UserService -->|Publish 'send-otp' event| RabbitMQ{RabbitMQ Broker}
    
    ChatService -->|Read/Write| MongoDB_Chat[(MongoDB: Chats & Messages)]
    ChatService -->|Media Storage| Cloudinary[(Cloudinary CDN)]
    ChatService -.->|Verify Token| UserService
    
    RabbitMQ -->|Consume 'send-otp'| MailService[Mail Service :5001]
    MailService -->|Send Email| SMTP[Gmail SMTP Server]
```

### 🛰️ Microservices Breakdown

1. **Frontend App (`/frontend`)**:
   * Built on **Next.js 15** (App Router) and **TailwindCSS v4**.
   * State management driven by React Context APIs for authentication and WebSocket states.
   * Real-time events connection via `socket.io-client`.
   * Integrates image and media upload with immediate layout updates.
   * UI components enhanced with custom micro-animations, loaders, and hot-toast feedback.

2. **User Microservice (`/backend/user`)**:
   * API endpoints for OTP request, login, verification, and user profile management.
   * Leverages **Redis** for two critical functions:
     * OTP Caching: Stores generated verification codes with a 5-minute expiry.
     * Rate Limiting: Restricts OTP generation to once per 60 seconds per email.
   * Publishes email notifications to **RabbitMQ** queue (`send-otp`).

3. **Mail Microservice (`/backend/mail`)**:
   * A lightweight worker service executing independently.
   * Consumes messages from RabbitMQ's `send-otp` queue.
   * Dispatches email securely utilizing **Nodemailer** through Gmail SMTP relays.

4. **Chat Microservice (`/backend/chat`)**:
   * Coordinates WebSocket connections for real-time interactivity:
     * Online statuses and dynamic typing indicators.
     * Chat rooms join/leave mechanics.
   * Persists channels, group sessions, and direct messages in **MongoDB**.
   * Handles media file transfers using **Multer** and **Cloudinary** integration.

---

## 🛠️ Tech Stack & Technologies

| Core Component | Technology / Library |
| :--- | :--- |
| **Frontend** | React 19, Next.js 15, TailwindCSS v4, Axios, Lucide Icons, Socket.io-client |
| **Backend Services** | Node.js, TypeScript, Express, Socket.io, Mongoose (MongoDB ODM) |
| **Caching & Auth** | Redis, JSON Web Tokens (JWT) |
| **Message Broker** | RabbitMQ (AMQP Protocol) |
| **Storage / Media** | Cloudinary CDN, Multer (multipart parser) |
| **Transports** | Nodemailer (SMTP) |

---

## 📂 Project Directory Structure

```text
loopchat/
├── backend/
│   ├── chat/              # Chat Microservice (Port: 5002)
│   │   ├── src/           # TypeScript source files
│   │   ├── .env.example   # Environment template
│   │   └── tsconfig.json  # TypeScript configuration
│   ├── mail/              # Mail Microservice (Port: 5001)
│   │   ├── src/           # TypeScript source files
│   │   ├── .env.example   # Environment template
│   │   └── tsconfig.json  # TypeScript configuration
│   └── user/              # User Microservice (Port: 5000)
│       ├── src/           # TypeScript source files
│       ├── .env.example   # Environment template
│       └── tsconfig.json  # TypeScript configuration
├── frontend/              # Next.js Frontend Application
│   ├── src/               # React components, contexts, and hooks
│   └── next.config.ts     # Next.js configurations
└── README.md              # Project Hub Documentation
```

---

## ⚙️ Environment Configurations

Each microservice expects a dedicated `.env` file within its root folder. Copy the `.env.example` file in each directory to `.env` and fill in the details.

### 1. User Service (`backend/user/.env`)
```ini
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<dbname>
REDIS_URL=rediss://default:<password>@<host>:<port>
RABBITMQ_URL=amqps://<username>:<password>@<host>/<vhost>
JWT_SECRET=your_jwt_secret_key
```

### 2. Mail Service (`backend/mail/.env`)
```ini
RABBITMQ_URL=your_rabbitmq_connection_url
SMTP_USER=your_gmail_address
SMTP_PASSWORD=your_gmail_app_password
```

### 3. Chat Service (`backend/chat/.env`)
```ini
PORT=5002
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<dbname>
JWT_SECRET=your_jwt_secret_key
USER_SERVICE=http://localhost:5000
Cloud_Name=your_cloudinary_cloud_name
Api_Key=your_cloudinary_api_key
Api_Secret=your_cloudinary_api_secret
```

---

## 🚀 Getting Started

Follow these steps to run the complete environment locally.

### 📋 Prerequisites

Ensure you have the following installed on your machine:
* [Node.js (v18+)](https://nodejs.org/)
* [MongoDB](https://www.mongodb.com/) (Local server or MongoDB Atlas cluster)
* [Redis](https://redis.io/) (Local instance or Upstash Redis server)
* [RabbitMQ](https://www.rabbitmq.com/) (Local server or CloudAMQP instance)
* [Cloudinary](https://cloudinary.com/) (Account for media assets API credentials)

### 📥 1. Installation

Install dependencies for all components by running the package manager inside each folder:

```bash
# Clone the repository
git clone https://github.com/your-username/loopchat.git
cd loopchat

# Install Frontend dependencies
cd frontend && npm install

# Install User Microservice dependencies
cd ../backend/user && npm install

# Install Mail Microservice dependencies
cd ../mail && npm install

# Install Chat Microservice dependencies
cd ../chat && npm install
```

### 🏃 2. Running in Development Mode

To launch services concurrently in watch/development mode, start each service in a separate terminal panel:

#### Terminal 1: User Service
```bash
cd backend/user
npm run dev
```

#### Terminal 2: Mail Service
```bash
cd backend/mail
npm run dev
```

#### Terminal 3: Chat Service
```bash
cd backend/chat
npm run dev
```

#### Terminal 4: Frontend Application
```bash
cd frontend
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

---

## 📡 API Reference & Events

### User Service (`:5000`)
* `POST /api/v1/user/login` — Request an OTP (dispatched to RabbitMQ, cached to Redis).
* `POST /api/v1/user/verify` — Verify the OTP and receive a JWT token (automatically provisions user account if new).
* `GET /api/v1/me` — Retrieve currently logged-in user profile details (JWT protected).
* `PUT /api/v1/user/update` — Update user profile display name.
* `GET /api/v1/user/all` — List all registered platform users.

### Chat Service (`:5002`)
* `POST /api/v1/chat/create` — Establish a new 1-on-1 or group chat room.
* `GET /api/v1/chat/all` — Retrieve all chats associated with the current user.
* `POST /api/v1/chat/message/:chatId` — Send a text or media message (supports file uploads to Cloudinary CDN).
* `GET /api/v1/chat/message/:chatId` — Fetch message history for a specific room.

### Socket.io Event Triggers (`:5002`)
* `connection` — Initializes user session, mapping connection `userId` to socket client.
* `joinChat (chatId)` — Enrolls user into a chat room stream.
* `leaveChat (chatId)` — Disconnects user from a chat room stream.
* `typing (data)` — Informs room participants that the user is typing.
* `stopTyping (data)` — Removes the typing indicator.
* `getOnlineUser` — Emits a list of active users to all connected clients.

---

## 🔒 Security Best Practices

1. **OTP Rate Limiting**: Redis checks OTP requests and locks down subsequent calls for 60 seconds per user, preventing SMTP quota exhaustion.
2. **Stateless Authentication**: Microservices communicate secure actions by verifying signatures using the shared `JWT_SECRET`.
3. **Database Security**: Ensure that the database is not publicly writeable and uses robust credential policies.

---

## 📄 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

## Deployment

The deployment uses one Vercel project for `frontend/` and a Render Blueprint for the user API, chat API (including Socket.IO), and mail background worker.

### Vercel

1. Import this repository, set the project Root Directory to `frontend`, and select Node.js `22.x` in Vercel project settings.
2. Keep the detected Next.js build settings (`npm run build` and `npm start`).
3. Set these Production environment variables to the public HTTPS URLs Render assigns to the two web services:
   - `NEXT_PUBLIC_USER_SERVICE_URL=https://<user-service>.onrender.com`
   - `NEXT_PUBLIC_CHAT_SERVICE_URL=https://<chat-service>.onrender.com`
4. Deploy again after changing either variable because Next.js embeds public environment values during the build.

### Render

1. Create a Blueprint from this repository and select the root `render.yaml` file. It creates `loopchat-user`, `loopchat-chat`, and the `loopchat-mail` worker.
2. Add the prompted secret values to the services. Use the same `JWT_SECRET` for user and chat; use the same `RABBITMQ_URL` for user and mail.
3. Set `MONGO_URI` for user and chat to MongoDB Atlas connection strings, and set `REDIS_URL` for user to a TLS Redis URL when required by the provider.
4. Set the chat service's Cloudinary values and the mail worker's Gmail app password.
5. Once the user web service is live, make sure its URL matches `USER_SERVICE` in the Blueprint. Set the two Vercel URLs above from the deployed Render services.

`RABBITMQ_URL` must use the full broker URL (`amqp://` or `amqps://`). The mail worker now uses the same URL format as the user service. Render health checks call `/health` on the user and chat services; the mail process is a background worker and does not expose HTTP.

The Blueprint does not create MongoDB, Redis, RabbitMQ, Cloudinary, SMTP credentials, or the Vercel project. Those provider resources and credentials must exist before the application can complete login and send messages.
