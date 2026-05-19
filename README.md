# OurWebinfo

A modern backend deployment and maintenance project for the OurWebinfo platform. Built with Node.js, Express, MySQL, and Vanilla JavaScript with a responsive UI.

## ✨ Features

### Core Functionality
- ✅ Report lost or found items
- ✅ Real-time search and filtering
- ✅ CRUD operations (Create, Read, Update, Delete)
- ✅ Status tracking (Lost, Found, Claimed)
- ✅ Image upload support
- ✅ Contact information management
- ✅ Responsive design (Desktop, Tablet, Mobile)

### Advanced Features
- 🔍 Advanced search with multiple filters
- 📸 Image upload and storage
- 🏷️ Category-based organization
- ⏰ Timestamp tracking for all items
- 📱 Mobile-friendly responsive UI
- 🎨 Modern glassmorphism design
- ✔️ Input validation and XSS protection
- 🔒 SQL injection prevention with parameterized queries

## 🛠️ Tech Stack

### Backend
- **Server**: Node.js with Express.js
- **Database**: MySQL
- **API**: RESTful JSON API
- **File Upload**: Multer
- **Validation**: Built-in input validation

### Frontend
- **HTML5**: Semantic markup
- **CSS3**: Modern responsive design with gradients and animations
- **JavaScript**: Vanilla JS (no frameworks)
- **AJAX**: Dynamic data fetching and form submission

## 📁 Project Structure

```
OurWebinfo/
├── backend/
│   ├── server.js              # Express server setup
│   ├── db.js                  # MySQL connection pool
│   └── routes/
│       └── items.js           # Item CRUD routes
├── frontend/
│   ├── index.html             # Main HTML structure
│   ├── styles.css             # Responsive styling
│   └── app.js                 # Frontend logic and API calls
├── uploads/                   # User-uploaded images
├── package.json               # Node dependencies
├── .env.example               # Environment variables template
├── .gitignore                 # Git ignore rules
├── database.sql               # Database schema
└── README.md                  # This file
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v14+)
- npm (v6+)
- MySQL Server
- Git

### 1. Clone or Extract the Project

```bash
cd OurWebinfo
```

### 2. Install Dependencies

```bash
npm install
```

> If you added new dependencies, run `npm install` again after pulling the latest project changes.

### 3. Setup Database

1. Open MySQL and create the database:
```bash
mysql -u root -p < database.sql
```

2. Or run these SQL commands in MySQL:
```sql
CREATE DATABASE lost_found_db;
USE lost_found_db;
-- Run the SQL commands from database.sql
```

> Optional local deployment path:
> Copy the project folder to `D:\OurWebinfo` before running setup if required by your environment, and then use `cd D:\OurWebinfo`.

### 4. Configure Environment Variables

1. Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

2. Edit `.env` with your database credentials:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=lost_found_db
SERVER_PORT=5000
NODE_ENV=development
```

### 5. Start the Backend Server

```bash
npm start
```

Or for development with auto-reload:
```bash
npm run dev
```

Server will run on `http://localhost:5000`

### 6. Open the Frontend

1. Open `frontend/index.html` in your browser
2. Or use a local server:
```bash
# Using Python 3
python -m http.server 8000 --directory frontend

# Using Node.js
npx http-server frontend -p 8000
```

Then navigate to `http://localhost:8000`

## 📡 API Endpoints

### Items API

#### Get All Items
```http
GET /api/items
```

**Response:**
```json
{
  "success": true,
  "data": [...],
  "total": 5
}
```

#### Search Items
```http
GET /api/items/search?q=iphone&category=Electronics&location=mall&type=lost
```

**Query Parameters:**
- `q`: Search query (searches name and description)
- `category`: Filter by category
- `location`: Filter by location
- `type`: Filter by type (lost/found)

#### Get Item by ID
```http
GET /api/items/:id
```

#### Create Item
```http
POST /api/items
Content-Type: multipart/form-data

{
  "type": "lost",
  "name": "iPhone 14",
  "category": "Electronics",
  "description": "Black iPhone 14 with case",
  "location": "Downtown Mall",
  "contact": "john@email.com",
  "image": (file)
}
```

#### Update Item
```http
PUT /api/items/:id
Content-Type: multipart/form-data

{
  "type": "lost",
  "name": "iPhone 14",
  "category": "Electronics",
  "description": "Updated description",
  "location": "Downtown Mall",
  "contact": "john@email.com",
  "image": (file - optional)
}
```

#### Delete Item
```http
DELETE /api/items/:id
```

## 🎨 UI Components

### Header
- Logo and tagline
- Sticky navigation

### Hero Section
- Welcoming headline
- Platform description

### Action Bar
- "Report Lost Item" button
- "Report Found Item" button

### Search & Filter
- Text search box
- Type filter (Lost/Found)
- Category filter
- Location filter
- Reset filters button

### Item Cards
- Item image (with placeholder)
- Status badge (Lost/Found/Claimed)
- Category tag
- Item title and description
- Location and contact info
- Timestamp
- Action buttons (View, Edit, Delete)

### Modals
- **Item Form Modal**: For adding/editing items
- **View Details Modal**: Full item information
- **Confirmation Modal**: Delete confirmation

### Responsive Features
- Mobile-first design
- Grid layouts with auto-fit
- Touch-friendly buttons
- Optimized modals for mobile

## 🔒 Security Features

- ✅ SQL injection prevention with parameterized queries
- ✅ XSS protection through HTML escaping
- ✅ File type validation for uploads
- ✅ File size limits (5MB max)
- ✅ Input validation on both client and server
- ✅ CORS enabled for cross-origin requests

## 📋 Database Schema

### items Table

| Column | Type | Description |
|--------|------|-------------|
| id | INT | Primary key, auto-increment |
| type | ENUM | 'lost' or 'found' |
| name | VARCHAR(255) | Item name |
| category | VARCHAR(100) | Item category |
| description | TEXT | Detailed description |
| location | VARCHAR(255) | Where item was lost/found |
| contact | VARCHAR(255) | Contact information |
| image | VARCHAR(500) | Image file path |
| status | ENUM | 'lost', 'found', or 'claimed' |
| created_at | TIMESTAMP | Item creation time |
| updated_at | TIMESTAMP | Last update time |

## 🎯 Categories Supported

- Electronics
- Documents
- Jewelry
- Keys
- Wallet
- Clothing
- Pet
- Other

## 🚨 Troubleshooting

### "Cannot connect to database"
- Ensure MySQL is running
- Check database credentials in `.env`
- Verify database exists: `mysql -u root -p -e "SHOW DATABASES;"`

### "Port 5000 already in use"
- Change `SERVER_PORT` in `.env`
- Or kill the process using port 5000

### "CORS errors in browser"
- Ensure `frontend/app.js` points to correct API URL
- Check if backend is running on correct port

### "Images not displaying"
- Ensure `uploads/` folder exists and is readable
- Check file permissions
- Verify image path in database

### "Cannot upload images"
- Check `uploads/` folder permissions
- Verify file size is under 5MB
- Ensure file is a valid image format

## 📝 Common Tasks

### Add More Categories
Edit `frontend/index.html` and backend validation:
```html
<option value="NewCategory">New Category</option>
```

### Change Upload Limit
Edit `backend/routes/items.js`:
```javascript
limits: { fileSize: 10 * 1024 * 1024 } // 10MB
```

### Add Authentication
1. Create users table
2. Add authentication middleware
3. Hash passwords with bcrypt
4. Add JWT tokens for session management

### Add Email Notifications
1. Configure SMTP in `.env`
2. Use Nodemailer to send emails
3. Add notification logic in routes

## 🌐 Deployment

### Deploy to Heroku

1. Install Heroku CLI
2. Login to Heroku: `heroku login`
3. Create app: `heroku create your-app-name`
4. Set environment variables: `heroku config:set DB_HOST=...`
5. Deploy: `git push heroku main`

### Deploy to AWS
1. Use EC2 for the server
2. Use RDS for MySQL database
3. Use S3 for image storage
4. Use CloudFront for CDN

## 📚 Resources

- [Express Documentation](https://expressjs.com/)
- [MySQL Documentation](https://dev.mysql.com/doc/)
- [MDN Web Docs](https://developer.mozilla.org/)
- [Multer Documentation](https://github.com/expressjs/multer)

## 📄 License

MIT License - Feel free to use this project for personal or commercial purposes.

## 👨‍💻 Author

Built with ❤️ for the community

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## ⭐ Show Your Support

If you find this project helpful, please give it a star! ⭐

---

**Happy searching! 🔍**
