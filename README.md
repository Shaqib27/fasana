# 🌑 Whisper — Anonymous Thought Sharing Platform

A production-ready, full-stack anonymous thought-sharing web application where users can freely share thoughts, confessions, and life lessons — without revealing their real identity.

---

## ✨ Features

- 🎭 **Auto-generated anonymous usernames** (e.g. `SilentWolf_392`)
- 📝 **Create posts** with categories and mood tags
- 🔥 **Trending algorithm** with real-time scoring
- ❤️ **Reaction system** (Like, Insightful, Relatable)
- 💬 **Comment system** (fully anonymous)
- 🔍 **Search** across posts, categories, and moods
- 🗂️ **Category exploration** page
- 🌅 **Thought of the Day** highlight
- 🛡️ **Content moderation** (profanity filter, hate speech detection)
- 🚩 **Report system** with auto-flagging threshold
- 👤 **Anonymous profile** with stats
- 🔄 **Username regeneration** (once per 7 days)
- ⚡ **Rate limiting** (10 posts/hr, 30 comments/hr)

---

## 🏗️ Tech Stack

| Layer       | Technology                          |
|-------------|-------------------------------------|
| Frontend    | Next.js 14, React, Tailwind CSS     |
| Backend     | Python, FastAPI                     |
| Database    | MongoDB Atlas (Motor async driver)  |
| Auth        | JWT (anonymous session-based)       |
| Hosting     | Vercel (FE) + Render (BE) + Atlas   |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.11+
- MongoDB (local or Atlas)
- Docker + Docker Compose (optional)

---

### Option A: Docker (Recommended)

```bash
# Clone and start all services
docker-compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

---

### Option B: Manual Setup

#### Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy and configure environment
cp ../.env .env
# Edit .env with your MongoDB URL and JWT secret

# Run the API server
python run.py
```

#### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local

# Run dev server
npm run dev
```

---

## 📁 Project Structure

```
anonymous-thought-platform/
├── frontend/                   # Next.js 14 application
│   └── src/
│       ├── app/                # App router pages
│       │   ├── page.tsx        # Landing page
│       │   ├── feed/           # Home feed
│       │   ├── create/         # Create post
│       │   ├── post/[id]/      # Post detail + comments
│       │   ├── category/[name] # Category browse
│       │   ├── profile/        # Anonymous profile
│       │   └── search/         # Search
│       ├── components/         # Reusable components
│       ├── services/           # API service layer
│       ├── context/            # Auth context
│       └── types/              # TypeScript types
│
├── backend/                    # FastAPI application
│   └── app/
│       ├── main.py             # App entry point
│       ├── core/               # Settings + security
│       ├── database/           # MongoDB connection + indexes
│       ├── models/             # Pydantic data models
│       ├── schemas/            # Request/response schemas
│       ├── routes/             # API route handlers
│       ├── services/           # Business logic
│       └── middleware/         # Auth + rate limiting
│
├── docker-compose.yml
└── .env
```

---

## 🔌 API Reference

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/anonymous-login` | Create anonymous session |
| GET | `/api/auth/me` | Get current user |
| POST | `/api/auth/regenerate-username` | Get new username |

### Posts
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/posts/create` | Create a post |
| GET | `/api/posts/feed` | Get paginated feed |
| GET | `/api/posts/trending` | Get trending posts |
| GET | `/api/posts/category/{category}` | Posts by category |
| GET | `/api/posts/search?q=keyword` | Search posts |
| GET | `/api/posts/thought-of-the-day` | Daily featured post |
| GET | `/api/posts/{post_id}` | Single post |

### Social
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/comments/add` | Add comment |
| GET | `/api/comments/{post_id}` | Get comments |
| POST | `/api/reactions/add` | Toggle reaction |
| POST | `/api/report` | Report post |

---

## 🚀 Production Deployment

### Frontend → Vercel

```bash
cd frontend
vercel --prod
# Set env: NEXT_PUBLIC_API_URL=https://your-backend.onrender.com
```

### Backend → Render

1. Create a new Web Service on [render.com](https://render.com)
2. Connect your GitHub repo
3. Root directory: `backend`
4. Build command: `pip install -r requirements.txt`
5. Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
6. Set environment variables from `.env`

### Database → MongoDB Atlas

1. Create free cluster at [cloud.mongodb.com](https://cloud.mongodb.com)
2. Get connection string
3. Set `MONGODB_URL` in Render environment variables
4. Whitelist Render's IP or use 0.0.0.0/0

---

## 🔒 Security Notes

- JWT tokens expire in 30 days (configurable)
- Rate limiting: 10 posts/hr, 30 comments/hr per IP
- Content moderation runs on every post and comment
- Posts auto-flag when reaching 5 reports
- No PII stored — only anonymous usernames

---

## 📊 Trending Algorithm

```
Score = (2 × reactions) + (3 × comments) + (1 / hours_since_post)
```

Higher scores surface newer, highly-engaged content. Scores update on each reaction/comment.

---

## 🎨 Design System

- **Font**: Playfair Display (display) + DM Sans (body)
- **Theme**: Deep void dark with aurora purple accents
- **UI Style**: Cosmic minimalism with glass morphism
- **Animations**: CSS keyframes + subtle micro-interactions
- **Colors**: `#04030a` base · `#7c3aed` accent · `#f0eef8` text

---

## 📄 License

MIT License — Build freely.
