# RayyanCart - Full E-Commerce Platform

Welcome to the RayyanCart project repository.

## 🚀 Tech Stack
- **Framework:** Next.js 14 (App Router, React 18, TypeScript)
- **Styling:** Tailwind CSS, Lucide Icons
- **Database ORM:** Prisma ORM
- **Database:** PostgreSQL 16
- **Deployment:** Docker & Docker Compose, Nginx reverse proxy

---

## 🌐 Live Server Details
- **Website:** https://rayyancart.com
- **Admin Portal:** https://rayyancart.com/admin/login
  - **Username:** `admin` (or `admin@rayyancart.com`)
  - **Password:** `2026@rayyan` (fallback: `rayyan2026`)
- **VPS Host:** `187.53.134.49`
- **SSH User:** `root`
- **Project Directory on Server:** `/opt/rayyancart`

---

## 📦 Project Structure
- `/src/app` - Next.js App Router (Storefront & `/admin` dashboard)
- `/src/components` - Reusable UI components & layouts
- `/prisma` - Database schema (`schema.prisma`) & migrations
- `docker-compose.yml` - Production & staging container setup
- `rayyancart_db_dump.sql` - Complete live PostgreSQL database dump

---

## 🛠️ Local Development Setup

### Option 1: Running with Docker Compose (Recommended)
```bash
# Build and start both app and postgres database
docker compose up -d --build

# View application logs
docker compose logs -f rayyan-app
```
The app will be accessible at `http://localhost:3000`.

### Option 2: Running Locally with Node.js
1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file in the root directory:
   ```env
   DATABASE_URL="postgresql://rayyancart_user:rayyan_secret_pass_2026@localhost:5432/rayyancart_db?schema=public"
   JWT_SECRET="rayyan_jwt_secret_token_2026"
   ADMIN_USER="admin"
   ADMIN_PASSWORD="2026@rayyan"
   NEXT_PUBLIC_APP_URL="http://localhost:3000"
   ```
3. Generate Prisma client:
   ```bash
   npx prisma generate
   ```
4. Restore the database (if needed):
   ```bash
   psql -U rayyancart_user -d rayyancart_db < rayyancart_db_dump.sql
   ```
5. Run development server:
   ```bash
   npm run dev
   ```

---

## 🔄 Deploying Updates to Live VPS
```bash
# SSH into the VPS
ssh -i /path/to/rayyan_key root@187.53.134.49

# Go to project directory
cd /opt/rayyancart

# Pull or apply changes, then rebuild
docker compose up -d --build rayyan-app
```
