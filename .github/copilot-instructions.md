# OurWebinfo - Development Instructions

This is a full-stack backend deployment project for the OurWebinfo platform.

## Project Overview

A modern platform combining Node.js/Express backend, MySQL database, and responsive vanilla JavaScript frontend for managing lost and found items.

## Tech Stack

- **Backend**: Node.js with Express.js
- **Database**: MySQL
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **APIs**: RESTful JSON API
- **File Upload**: Multer for image handling

## Key Features

1. Report lost or found items
2. Real-time search and filtering
3. CRUD operations with validation
4. Image upload support (5MB max)
5. Status tracking (Lost, Found, Claimed)
6. Responsive mobile-friendly UI
7. XSS protection and SQL injection prevention

## Project Structure

```
backend/
  server.js           - Express server
  db.js              - MySQL connection
  routes/items.js    - Item CRUD endpoints

frontend/
  index.html         - Main page
  styles.css         - Responsive styling
  app.js            - Frontend logic

uploads/             - User images
database.sql         - DB schema
package.json         - Dependencies
.env.example         - Config template
```

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Create Database
```bash
mysql -u root -p < database.sql
```

### 3. Configure Environment
Copy `.env.example` to `.env` and update:
- DB_HOST (localhost)
- DB_USER (root)
- DB_PASSWORD (your password)
- DB_NAME (lost_found_db)
- SERVER_PORT (5000)

### 4. Start Backend
```bash
npm start
```
Backend runs on http://localhost:5000

### 5. Open Frontend
Open `frontend/index.html` in browser or use:
```bash
python -m http.server 8000 --directory frontend
```
Then visit http://localhost:8000

## API Endpoints

- GET `/api/items` - Get all items
- GET `/api/items/search?q=` - Search items
- POST `/api/items` - Create item
- PUT `/api/items/:id` - Update item
- DELETE `/api/items/:id` - Delete item

## Important Notes

- Backend must be running on port 5000 for frontend to work
- Database connection required (MySQL must be running)
- Images uploaded to `uploads/` folder
- All API responses are JSON format
- Frontend uses CORS to communicate with backend
- Input validation on both client and server side

## Development Workflow

1. Backend changes → Restart server with `npm start`
2. Frontend changes → Refresh browser
3. Database changes → Update `database.sql` and reimport
4. Test API with Postman or similar tool

## Troubleshooting

**Database connection error**
- Check MySQL is running
- Verify `.env` credentials
- Ensure `lost_found_db` database exists

**Port already in use**
- Change `SERVER_PORT` in `.env`
- Or kill process: `lsof -i :5000`

**CORS errors**
- Ensure backend running on correct port
- Check API_BASE_URL in `frontend/app.js`

**Images not uploading**
- Check `uploads/` folder exists
- Verify file size under 5MB
- Check file permissions

## Next Steps

1. Test all CRUD operations
2. Verify search and filters work
3. Test image upload functionality
4. Test responsive design on mobile
5. Review security features
6. Consider adding authentication
7. Deploy to production

## Files to Review

- **Backend Logic**: `backend/routes/items.js`
- **Frontend UI**: `frontend/index.html` & `frontend/styles.css`
- **Frontend Logic**: `frontend/app.js`
- **Database Schema**: `database.sql`
- **Configuration**: `.env` file

---

**Last Updated**: April 16, 2026
**Status**: Production Ready
**Version**: 1.0.0
