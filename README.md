# LiteBlog - React Blog Website with MySQL

A full-stack blog application built with React, Node.js, Express, and MySQL (XAMPP). Users can sign up, log in, create, edit, and delete their own blogs, as well as like and comment on any blog post.

## Features

- ✅ User authentication (Sign up, Login, Logout)
- ✅ CRUD operations for blogs (Create, Read, Update, Delete)
- ✅ Only blog creators can edit/delete their own blogs
- ✅ All users can view, like, and comment on blogs
- ✅ Real-time like and comment functionality
- ✅ Beautiful, modern UI with responsive design
- ✅ Floating Action Button (FAB) for adding new blogs

## Prerequisites

Before you begin, make sure you have the following installed:

1. **Node.js** (v14 or higher) - [Download here](https://nodejs.org/)
2. **XAMPP** - [Download here](https://www.apachefriends.org/)
3. **npm** (comes with Node.js)

## Step-by-Step Setup Instructions

### Step 1: Install XAMPP and Start MySQL

1. Download and install XAMPP from the official website
2. Open XAMPP Control Panel
3. Start the **Apache** and **MySQL** services
   - Click the "Start" button next to Apache
   - Click the "Start" button next to MySQL
   - Both should show "Running" status

### Step 2: Create the Database

1. Open your web browser and go to: `http://localhost/phpmyadmin`
2. Click on "New" in the left sidebar to create a new database
3. Enter database name: `liteblog`
4. Select collation: `utf8mb4_general_ci`
5. Click "Create"

### Step 3: Import Database Schema

1. In phpMyAdmin, select the `liteblog` database you just created
2. Click on the "Import" tab at the top
3. Click "Choose File" and select the `database/schema.sql` file from this project
4. Click "Go" at the bottom
5. You should see a success message confirming the tables were created

**Alternative Method (Using SQL Tab):**
1. Select the `liteblog` database
2. Click on the "SQL" tab
3. Copy and paste the contents of `database/schema.sql`
4. Click "Go"

### Step 4: Configure Backend Environment

1. Navigate to the `server` folder in your project
2. Create a new file named `.env` (copy from `.env.example` if it exists)
3. Open `.env` and add the following configuration:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=liteblog
JWT_SECRET=your-secret-key-change-in-production
```

**Note:** 
- If your MySQL password is not empty, update `DB_PASSWORD` with your MySQL root password
- Change `JWT_SECRET` to a random secure string for production use

### Step 5: Install Backend Dependencies

1. Open a terminal/command prompt
2. Navigate to the project root directory
3. Install backend dependencies:

```bash
cd server
npm install
```

This will install all required packages:
- express
- mysql2
- cors
- bcryptjs
- jsonwebtoken
- dotenv

### Step 6: Install Frontend Dependencies

1. In a new terminal/command prompt (or navigate back to root)
2. Navigate to the client folder and install dependencies:

```bash
cd client
npm install
```

This will install React and all required dependencies including:
- react-router-dom
- axios

### Step 7: Start the Backend Server

1. Make sure you're in the `server` directory
2. Start the backend server:

```bash
npm start
```

You should see:
```
Connected to MySQL database
Server running on port 5000
```

**Keep this terminal window open** - the server needs to keep running.

3. Open a **new terminal/command prompt**
4. Navigate to the `client` directory
5. Start the React development server:

```bash
npm start
```

### Step 8: Start the Frontend and Backend Development Server Simultaneously

1. You can also run it by simply navigating to the `LiteBlog-Mysql` 
2. Then run in the terminal:

```bash
npm run dev
```


The React app will automatically open in your browser at `http://localhost:3000`

If it doesn't open automatically, manually navigate to `http://localhost:3000`

### Step 9: Using the Application

1. **Sign Up:**
   - You'll be redirected to the login page
   - Click "Sign up" link
   - Enter username, email, and password
   - Click "Sign Up"

2. **Login:**
   - Enter your email and password
   - Click "Login"

3. **Create a Blog:**
   - After logging in, you'll see the home page with all blogs
   - Click the **round "+" button** in the bottom right corner
   - Enter title and content
   - Click "Create"

4. **Edit Your Blog:**
   - Find your blog in the list
   - Click the "Edit" button (only visible on your own blogs)
   - Modify title or content
   - Click "Update"

5. **Delete Your Blog:**
   - Find your blog in the list
   - Click the "Delete" button (only visible on your own blogs)
   - Confirm deletion

6. **Like a Blog:**
   - Click the heart icon (❤️) on any blog
   - Click again to unlike

7. **Comment on a Blog:**
   - Click the comment icon (💬) on any blog
   - Type your comment in the text area
   - Click "Post Comment"

8. **Logout:**
   - Click the "Logout" button in the top right corner

## Project Structure

```
LiteBlog-Mysql/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── context/       # Auth context
│   │   ├── utils/         # API utilities
│   │   └── App.tsx        # Main app component
│   └── package.json
├── server/                # Node.js backend
│   ├── index.js          # Express server
│   ├── .env              # Environment variables
│   └── package.json
├── database/
│   └── schema.sql        # Database schema
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new user account
- `POST /api/auth/login` - Login user

### Blogs
- `GET /api/blogs` - Get all blogs
- `GET /api/blogs/:id` - Get single blog
- `POST /api/blogs` - Create new blog (requires auth)
- `PUT /api/blogs/:id` - Update blog (requires auth, owner only)
- `DELETE /api/blogs/:id` - Delete blog (requires auth, owner only)

### Likes
- `POST /api/blogs/:id/like` - Toggle like on blog (requires auth)
- `GET /api/blogs/:id/like-status` - Check if user liked blog (requires auth)

### Comments
- `GET /api/blogs/:id/comments` - Get all comments for a blog
- `POST /api/blogs/:id/comments` - Add comment (requires auth)

## Troubleshooting

### Database Connection Issues

**Problem:** "Database connection failed"

**Solutions:**
1. Make sure XAMPP MySQL is running
2. Check your `.env` file has correct database credentials
3. Verify database name is `liteblog`
4. If you set a MySQL password, update `DB_PASSWORD` in `.env`

### Port Already in Use

**Problem:** "Port 5000 is already in use"

**Solutions:**
1. Change `PORT` in `server/.env` to a different port (e.g., 5001)
2. Update `API_URL` in `client/src/utils/api.ts` to match the new port
3. Or stop the process using port 5000

### CORS Errors

**Problem:** CORS errors in browser console

**Solutions:**
1. Make sure backend server is running
2. Verify `API_URL` in `client/src/utils/api.ts` matches your backend port
3. Check that `cors` middleware is enabled in `server/index.js`

### Module Not Found Errors

**Problem:** "Cannot find module" errors

**Solutions:**
1. Make sure you've run `npm install` in both `server` and `client` directories
2. Delete `node_modules` folders and `package-lock.json` files
3. Run `npm install` again

### React App Won't Start

**Problem:** React app fails to start

**Solutions:**
1. Make sure you're in the `client` directory
2. Try deleting `node_modules` and running `npm install` again
3. Check Node.js version (should be v14 or higher)

## Running Both Servers Together

You can run both servers simultaneously using the root `package.json`:

```bash
# From project root
npm run dev
```

This requires `concurrently` package (already included in root `package.json`).

## Production Deployment

For production deployment:

1. Build the React app:
   ```bash
   cd client
   npm run build
   ```

2. Serve the built files using Express static middleware or a web server like Nginx

3. Update environment variables for production
4. Use a production-ready database (not XAMPP)
5. Set secure JWT secret
6. Enable HTTPS

## Technologies Used

- **Frontend:**
  - React (TypeScript)
  - React Router DOM
  - Axios
  - CSS3

- **Backend:**
  - Node.js
  - Express.js
  - MySQL2
  - JWT (JSON Web Tokens)
  - bcryptjs

- **Database:**
  - MySQL (via XAMPP)

## License

This project is open source and available for educational purposes.

## Support

If you encounter any issues during setup, please check:
1. All prerequisites are installed
2. XAMPP MySQL is running
3. Database is created and schema is imported
4. Environment variables are correctly set
5. All dependencies are installed

Happy Blogging! 🚀

