# Secure Connect and Communication Platform (Lab 4 - Web Dev III)

Backend project using Node.js, Express, JWT, bcrypt, dotenv, Socket.IO, EventEmitter and MongoDB.

## How to run
1. Install MongoDB and keep it running (or use a MongoDB Atlas link in `.env`)
2. `npm install`
3. Check the `.env` file (PORT, MONGO_URI, JWT_SECRET, JWT_EXPIRES, ADMIN_EMAIL)
4. `npm start`
5. Server runs on http://localhost:5000 and chat page opens at the same address

## Folder structure
```
secure-connect/
|-- config/db.js            MongoDB connection
|-- models/User.js          user schema (with role)
|-- models/Note.js          note schema (with owner)
|-- middleware/auth.js      verifyToken + isAdmin (RBAC)
|-- routes/auth.js          signup, login, profile, logout
|-- routes/notes.js         notes CRUD (protected)
|-- routes/admin.js         admin only routes
|-- events/appEvents.js     EventEmitter events
|-- public/index.html       simple chat page
|-- server.js               main file + Socket.IO
|-- .env
```

## API endpoints
| Method | URL | Access | Work |
|---|---|---|---|
| POST | /api/auth/signup | public | register user |
| POST | /api/auth/login | public | login, get JWT |
| GET | /api/auth/profile | token | own profile |
| POST | /api/auth/logout | public | clear cookie |
| GET | /api/notes | token | all own notes |
| GET | /api/notes/:id | token | one note |
| POST | /api/notes | token | create note |
| PUT | /api/notes/:id | token | update note |
| DELETE | /api/notes/:id | token | delete note |
| GET | /api/admin/users | admin | list users |
| DELETE | /api/admin/users/:id | admin | delete user |

## Testing in Postman
1. POST `/api/auth/signup` with `{"username":"victor","email":"victor@example.com","password":"123456"}` -> 201
2. POST `/api/auth/login` -> get token (also saved in cookie)
3. GET `/api/notes` without token -> 403 `No token provided`
4. POST `/api/notes` with token (Header `Authorization: Bearer <token>`) -> 201
5. GET `/api/notes` with token -> 200 list of notes
6. Open http://localhost:5000 in two browser tabs, login with two users and chat
7. Signup with the `ADMIN_EMAIL` from `.env` to get admin role, then try `/api/admin/users`

## Short explanation (for viva)
- **bcrypt**: password is hashed before saving, never stored as plain text. On login we use `bcrypt.compare`.
- **JWT**: after login server gives a token. Client sends it back with every request, so server needs no session.
- **verifyToken middleware**: checks the token, if missing -> 403, if wrong -> 401.
- **RBAC**: each user has a role (user/admin). `isAdmin` middleware blocks normal users from admin routes.
- **dotenv**: secret key, port and DB link are kept in `.env`, not in the code.
- **Notes**: every note has an `owner`, so a user can see/edit/delete only his own notes.
- **Socket.IO**: only users with valid token can connect. Users join a room and messages are sent to everyone in that room instantly.
- **EventEmitter**: when something happens (signup, login, note created) we `emit` an event and a listener prints a log.
