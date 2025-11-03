# CS-312-MiniProject-4

Blog Web Application using React.js frontend with Node.js/Express.js backend and PostgreSQL authentication.

An enhanced blog web application built with React.js (Vite), Node.js, Express.js, and PostgreSQL. Users can sign up/sign in, and manage blog posts (create, view, edit, delete). The React frontend replaces previous EJS templates.

## Prerequisites

Before running this application, make sure you have the following installed:

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm (Node Package Manager)

## Installation

1. Make sure you have Node.js and PostgreSQL installed on your system
2. Clone or download this project
3. Navigate to the project directory
4. Install dependencies:
   ```bash
   npm install
   ```

## Database Setup

### Option 1: Automated Setup (Recommended)
Run the automated setup script that will create the database, tables, and seed data:
```bash
npm run setup
```

### Option 2: Manual Setup
1. **Create the database**:
   ```sql
   CREATE DATABASE "BlogDB";
   ```

2. **Run the schema** to create tables:
   ```bash
   # Connect to PostgreSQL and run the schema
   psql -U postgres -d BlogDB -f database/schema.sql
   ```

3. **Seed the database** with sample data:
   ```bash
   npm run seed
   ```

4. **Update database configuration** (if needed):
   - Edit `config/database.js` to match your PostgreSQL settings
   - Update the password, host, or port if different from defaults

## Running the Application (Development)

**Quick Start (First Time):**

1. **Install dependencies:**
   ```bash
   npm install
   cd client
   npm install
   cd ..
   ```

2. **Set up the database:**
   - Make sure PostgreSQL is running
   - Update `config/database.js` with your PostgreSQL password (default is 'password')
   - Run the setup script:
   ```bash
   npm run setup
   ```

3. **Start the application (you'll need TWO terminal windows):**

   **Terminal 1 - Backend Server:**
   ```bash
   npm run dev
   ```
   Wait for: `Server is running on http://localhost:8000`

   **Terminal 2 - React Frontend:**
   ```bash
   cd client
   npm run dev
   ```
   Wait for: The Vite dev server to start (usually on port 5173)

4. **Open your browser:**
   - Go to **http://localhost:5173**
   - The React app will proxy API calls to the backend automatically

**Note:** You need both servers running simultaneously - the backend on port 8000 and the React dev server on port 5173.

## Usage

### Authentication
1. **Sign Up**: Click "Sign Up" to create a new account with a unique user ID, password, and name
2. **Sign In**: Use your credentials to access the blog
3. **Logout**: Click "Logout" to end your session

### Blog Management
1. **Create a Post**: When signed in, fill out the form on the homepage with the post title and content, then click "Create Post"
2. **View Posts**: All posts are displayed on the homepage with creation time, author information, and update timestamps
3. **Edit a Post**: Click the "Edit" button on your own posts to modify their content
4. **Delete a Post**: Click the "Delete" button on your own posts to remove them (with confirmation)

### Sample Login Credentials
After running the seed script, you can use these accounts to test the application:
- **User 1**: `john_doe` / `password123`
- **User 2**: `jane_smith` / `mypassword`
- **User 3**: `bob_wilson` / `secret123`

## Running the Application (Production)

1. Build the React app:
   ```bash
   cd client
   npm run build
   ```
2. Start the Express server (serves API and built frontend on the same port):
   ```bash
   cd ..
   npm start
   ```
3. Open `http://localhost:8000`

## Technical Details

- **Frontend**: React 18 with Vite (dev server on 5173)
- **Backend**: Node.js with Express.js (API on 8000)
- **Database**: PostgreSQL with proper schema design
- **Templating**: React replaces previous EJS views
- **Authentication**: express-session with bcryptjs password hashing
- **Styling**: Bootstrap + small custom CSS
- **Data Storage**: PostgreSQL database (data persists between server restarts)
- **Ports**: 5173 (dev UI), 8000 (API). In production, Express serves the built UI on 8000
- **Security**: Password hashing, SQL injection prevention, user authorization

## Database Schema

### Users Table
- `user_id` (VARCHAR, Primary Key)
- `password` (VARCHAR, Hashed with bcrypt)
- `name` (VARCHAR)
- `created_at` (TIMESTAMP)

### Blogs Table
- `blog_id` (SERIAL, Primary Key)
- `creator_name` (VARCHAR)
- `creator_user_id` (VARCHAR, Foreign Key to users.user_id)
- `title` (VARCHAR)
- `body` (TEXT)
- `date_created` (TIMESTAMP)
- `date_updated` (TIMESTAMP)

## Security Features

- Password hashing with bcryptjs
- Session-based authentication
- User authorization for post operations
- SQL injection prevention with parameterized queries
- Input validation and sanitization
- Secure session management

### Setup Issues
- Make sure PostgreSQL is running before running `npm run setup`
- Check that you have permission to create databases
- Verify your PostgreSQL password in the setup script
