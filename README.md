# 🐊 Gator — Terminal RSS Feed Aggregator

Gator is a command-line RSS feed aggregator built with TypeScript, Node.js, PostgreSQL, and Drizzle ORM. It lets you follow RSS feeds, automatically scrape posts in the background, and browse the latest content — all from your terminal.

---

## 📋 Prerequisites

Before running Gator, make sure you have the following installed:

| Requirement | Version | Notes |
|---|---|---|
| [Node.js](https://nodejs.org/) | v18+ | Required to run TypeScript via `tsx` |
| [PostgreSQL](https://www.postgresql.org/) | v14+ | Used as the database |
| [Git](https://git-scm.com/) | Any | For cloning the repo |

---

## 🚀 Installation

### 1. Clone the repository

```bash
git clone https://github.com/your-username/gator.git
cd gator
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up PostgreSQL

Make sure PostgreSQL is running and create a database for Gator:

```bash
psql -U postgres
CREATE DATABASE gator;
\q
```

### 4. Create the config file

Gator reads its configuration from `~/.gatorconfig.json` in your home directory. Create this file with your PostgreSQL connection string:

```bash
touch ~/.gatorconfig.json
```

Then add the following content:

```json
{
  "db_url": "postgres://your_user:your_password@localhost:5432/gator"
}
```

Replace `your_user`, `your_password`, and `gator` with your actual PostgreSQL credentials and database name.

### 5. Run database migrations

```bash
npm run db:migrate
```

This will create all the required tables (`users`, `feeds`, `feed_follows`, `posts`).

---

## ⚙️ Configuration

The config file lives at `~/.gatorconfig.json` and supports the following fields:

```json
{
  "db_url": "postgres://user:password@localhost:5432/dbname",
  "current_user_name": "your_username"
}
```

> `current_user_name` is managed automatically by the `login` and `register` commands — you don't need to set it manually.

---

## 💻 Usage

All commands are run using:

```bash
npm run start <command> [arguments]
```

---

## 📖 Commands

### User Management

#### `register <name>`
Create a new user account and log in as that user.

```bash
npm run start register alice
```

#### `login <name>`
Switch to an existing user.

```bash
npm run start login alice
```

#### `users`
List all registered users. The currently logged-in user is marked with `(current)`.

```bash
npm run start users
```

#### `reset`
⚠️ **Danger:** Deletes all data from the database. Useful for development and testing.

```bash
npm run start reset
```

---

### Feed Management

#### `addfeed <name> <url>`
Add a new RSS feed to the database and automatically follow it. You must be logged in.

```bash
npm run start addfeed "Hacker News" "https://news.ycombinator.com/rss"
npm run start addfeed "Boot.dev Blog" "https://blog.boot.dev/index.xml"
npm run start addfeed "TechCrunch" "https://techcrunch.com/feed/"
```

#### `feeds`
List all RSS feeds in the database along with who added them.

```bash
npm run start feeds
```

#### `follow <url>`
Follow an existing feed by its URL. You must be logged in.

```bash
npm run start follow "https://news.ycombinator.com/rss"
```

#### `following`
List all the feeds the current user is following.

```bash
npm run start following
```

#### `unfollow <url>`
Stop following a feed by its URL. You must be logged in.

```bash
npm run start unfollow "https://news.ycombinator.com/rss"
```

---

### Aggregation

#### `agg <interval>`
Start the feed aggregator. It will continuously fetch posts from all feeds in the database, cycling through them and storing new posts. Runs until you press `Ctrl+C`.

The `interval` argument sets how long to wait between fetches. Supported units:
- `ms` — milliseconds (e.g. `500ms`)
- `s` — seconds (e.g. `30s`)
- `m` — minutes (e.g. `1m`)
- `h` — hours (e.g. `1h`)

```bash
npm run start agg 30s
```

Example output:
```
Collecting feeds every 30s

Fetching: Hacker News (https://news.ycombinator.com/rss)
Found 30 posts in "Hacker News"

Fetching: Boot.dev Blog (https://blog.boot.dev/index.xml)
Found 15 posts in "Boot.dev Blog"
```

> 💡 **Tip:** Run `agg` in a separate terminal window while using other commands in another.

---

### Browsing Posts

#### `browse [limit]`
Display the latest posts from feeds you follow. Defaults to showing 2 posts. You must be logged in.

```bash
npm run start browse        # shows 2 posts
npm run start browse 10     # shows 10 posts
```

Example output:
```
========================================
Feed:  Hacker News
Title: Show HN: I built a terminal RSS reader
URL:   https://news.ycombinator.com/item?id=123456
Date:  Sun Feb 22 2026
Desc:  A fast, minimal RSS reader for the terminal...
========================================
```

---

## 🔄 Typical Workflow

```bash
# 1. Register and set up feeds
npm run start register alice
npm run start addfeed "Hacker News" "https://news.ycombinator.com/rss"
npm run start addfeed "Boot.dev Blog" "https://blog.boot.dev/index.xml"

# 2. In Terminal 1 — run the aggregator in the background
npm run start agg 1m

# 3. In Terminal 2 — browse your posts
npm run start browse 5
```

---

## 🛠️ Tech Stack

- **Runtime:** Node.js with [tsx](https://github.com/privatenumber/tsx) for TypeScript execution
- **Language:** TypeScript
- **Database:** PostgreSQL
- **ORM:** [Drizzle ORM](https://orm.drizzle.team/)
- **Config:** JSON file stored in the user's home directory

---

## 📁 Project Structure

```
gator/
├── src/
│   ├── handlers/          # Command handler functions
│   │   ├── agg.ts         # Feed aggregation loop
│   │   ├── browse.ts      # Browse posts command
│   │   ├── login.ts       # Login command
│   │   ├── register.ts    # Register command
│   │   ├── reset.ts       # Reset command
│   │   └── users.ts       # List users command
│   ├── lib/
│   │   └── db/
│   │       ├── index.ts   # Drizzle DB connection
│   │       ├── schema.ts  # Table definitions
│   │       ├── feeds.ts   # Feed queries
│   │       ├── feedFollows.ts  # Feed follow queries
│   │       ├── posts.ts   # Post queries
│   │       └── users.ts   # User queries
│   ├── commands.ts        # Command registry + middleware
│   ├── config.ts          # Config file reader/writer
│   └── index.ts           # CLI entry point
├── migrations/            # SQL migration files
├── drizzle.config.ts      # Drizzle configuration
├── package.json
└── README.md
```

---

## 🧪 Development

Run the test suite used during development:

```bash
# Reset the database and run through all commands
npm run start reset
npm run start register testuser
npm run start addfeed "Hacker News" "https://news.ycombinator.com/rss"
npm run start agg 5s
# Wait a few seconds, then Ctrl+C
npm run start browse 5
```

---

## 📄 License

MIT — feel free to use, modify, and distribute this project.

---

## 🙏 Acknowledgements

Built as part of the [Boot.dev](https://boot.dev) backend development curriculum.
