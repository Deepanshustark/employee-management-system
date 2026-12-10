Employee Management System (EMS)
A full-stack Employee Management System with role-based access for Admin and Employee users.
Live deployment
- Backend API: https://employee-management-api-6vkh.onrender.com
- Frontend: https://employee-management-system-sigma-beryl.vercel.app/
- GitHub repository: Add your repository URL here.
The GitHub URL is still a placeholder because it was not provided.

Tech stack
Frontend
- React
- Vite
- Tailwind CSS
- React Router
- Axios
- React Hook Form
- React Hot Toast
- Lucide React
Backend
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JSON Web Tokens (JWT)
- bcryptjs
- cookie-parser
- CORS
Main features
Authentication and authorization
- Admin and Employee roles.
- Password hashing with bcryptjs.
- JWT-based authentication using an HTTP-only cookie.
- Protected routes and role-based access.
- Logout clears the authentication cookie.
- Inactive users cannot continue using the system.
Admin
- Dashboard overview.
- Create, view, update, and deactivate/delete employee records.
- Create, view, update, and delete departments.
- Activate or deactivate departments.
- Search and filter employees.
- View employee details.
Employee
- Secure employee login.
- Employee dashboard.
- View personal profile information.
- Employee users can access their own profile through the protected profile endpoint.
Employee records
- Automatically generated employee IDs.
- Employee and login-user records are created together.
- Duplicate email validation.
- Department validation; employees must be assigned to an active department.
- Soft deletion for employee records.
Project structure
The project is divided into frontend and backend applications.
employee-management-system/
├── backend/
│   ├── scripts/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── utils/
│   ├── app.js
│   ├── server.js
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/
    │   ├── components/
    │   ├── features/
    │   ├── layouts/
    │   └── utils/
    ├── index.html
    └── package.json
Run locally
1. Clone the repository
git clone YOUR_GITHUB_REPOSITORY_URL
cd employee-management-system
2. Backend setup
cd backend
npm install
Create a .env file in the backend directory:
# Local backend development
PORT=3000
NODE_ENV=development

# Use the exact MongoDB variable name read by your backend code.
# Your supplied configuration uses MONGODB_URI.
MONGODB_URI=your_mongodb_atlas_connection_string

JWT_SECRET=replace_with_a_new_strong_random_secret
CLIENT_URL=http://localhost:5173

ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_new_admin_password
The application uses the following backend environment variables:
Variable	Purpose
PORT	Backend server port
NODE_ENV	Environment such as development or production
MONGODB_URI or MONGO_URI	MongoDB Atlas connection string; use the exact name referenced in your backend configuration
JWT_SECRET	Secret used to sign JWTs
CLIENT_URL	Frontend origin allowed by CORS
ADMIN_NAME	Initial admin name, if the seed script uses it
ADMIN_EMAIL	Initial admin email, if the seed script uses it
ADMIN_PASSWORD	Initial admin password, if the seed script uses it


Start the backend:
npm run dev
For production:
npm start
The backend health endpoint is:
GET http://localhost:3000/
Expected response:
{
  "success": true,
  "message": "Employee Management API is running"
}
3. Frontend setup
Open a second terminal:
cd frontend
npm install
Configure the frontend API base URL in the environment file using the variable name already read by src/api/axiosInstance.js. For local development, its value should point to:
http://localhost:3000
Do not add a new environment variable name unless you also update axiosInstance.js to read it.

Start the frontend:
npm run dev
Vite normally serves the frontend at:
http://localhost:5173
API overview
Base URL for local development:
http://localhost:3000
Deployed backend base URL:
https://employee-management-api-6vkh.onrender.com
Deployed frontend:
https://employee-management-system-sigma-beryl.vercel.app/
All API paths below are relative to the base URL.
Authentication
Method	Endpoint	Purpose
POST	/api/auth/login	Log in
POST	/api/auth/logout	Log out and clear the auth cookie


Authentication uses an HTTP-only cookie. In Postman, keep cookie handling enabled for the same backend host. Do not store the JWT in browser local storage.
Employees
Method	Endpoint	Access	Purpose
GET	/api/employees	Admin	List/search employees
POST	/api/employees	Admin	Create an employee and linked login account
GET	/api/employees/me	Employee	Get the logged-in employee's profile
GET	/api/employees/:id	Admin	Get an employee
PUT	/api/employees/:id	Admin	Update an employee
DELETE	/api/employees/:id	Admin	Soft-delete an employee


Employee creation fields:
{
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "password": "ChangeMe123!",
  "department": "MONGODB_DEPARTMENT_OBJECT_ID",
  "designation": "Software Engineer",
  "phone": "9876543210",
  "address": "Ghaziabad, Uttar Pradesh",
  "dateOfBirth": "2002-05-15",
  "joiningDate": "2026-12-01",
  "employmentType": "Full-time",
  "salary": 35000
}
Use a real department _id returned by GET /api/departments. The exact accepted employmentType values are defined by the backend model.

The employee list supports search and department filtering. Department filtering uses:
GET /api/employees?department=DEPARTMENT_OBJECT_ID
Departments
Method	Endpoint	Access	Purpose
GET	/api/departments	Authenticated	List departments
GET	/api/departments/:id	Authenticated	Get a department
POST	/api/departments	Admin	Create a department
PUT	/api/departments/:id	Admin	Update a department or its active status
DELETE	/api/departments/:id	Admin	Delete a department


Create department body:
{
  "name": "Engineering",
  "description": "Software development department"
}
Update department body:
{
  "name": "Engineering",
  "description": "Product and software engineering",
  "isActive": true
}
A department with active employees assigned to it cannot be deleted.
Postman testing
Import EMS.postman_collection.json into Postman.
1. Select the collection's Variables tab.
2. Set baseUrl to https://employee-management-api-6vkh.onrender.com for the deployed API, or http://localhost:3000 locally.
3. Run Login using an existing Admin account.
4. Keep Postman's cookie jar enabled. The login response sets the HTTP-only authentication cookie.
5. Run the Admin employee and department requests.
6. To test the Employee-only profile request, log in with an Employee account in a separate Postman session or clear/switch the saved cookie first.
The collection uses cookie-based authentication. If your backend also accepts a bearer token, you may add it manually in Postman's Authorization tab.
Deployment notes
Backend on Render
- Set the Render root directory to backend if the repository contains separate frontend and backend folders. Render provides its own PORT at runtime; your server should listen on process.env.PORT || 3000.
- Build command: npm install
- Start command: npm start
- Add the MongoDB connection variable your backend actually reads (MONGODB_URI or MONGO_URI), JWT_SECRET, CLIENT_URL, and the other required environment variables in Render. Set NODE_ENV=production on Render.
- CLIENT_URL must be set to https://employee-management-system-sigma-beryl.vercel.app in Render (the deployed frontend origin, without a trailing slash). For local development, use http://localhost:5173.
Frontend on Vercel
- Set the Vercel root directory to frontend if the repository contains separate frontend and backend folders.
- Add the frontend API environment variable used by src/api/axiosInstance.js, with https://employee-management-api-6vkh.onrender.com as its value.
- Redeploy after changing environment variables.
Security notes
- Never commit .env files or publish database credentials, JWT secrets, or admin passwords.
- Use a strong unique JWT_SECRET.
- Use HTTPS in production.
- Keep the admin account credentials private.
- Public Admin registration should remain disabled; create or seed Admin accounts through the project's controlled setup process.
Future enhancement
Profile image upload is intentionally not included in this version of the documentation. It can be added as a separate enhancement later.
Environment configuration reminder
Use separate values for local development and production:
- Local backend: PORT=3000, NODE_ENV=development, CLIENT_URL=http://localhost:5173.
- Render backend: NODE_ENV=production, and set CLIENT_URL=https://employee-management-system-sigma-beryl.vercel.app.
- Vercel frontend: set the API URL variable read by src/api/axiosInstance.js to https://employee-management-api-6vkh.onrender.com.
Do not paste database usernames/passwords, JWT secrets, or administrator passwords into this README, Postman collection, GitHub, or screenshots. Keep them only in local .env and the deployment provider's environment-variable settings. Confirm whether the backend reads MONGODB_URI or MONGO_URI before setting the deployment variable; the name must match the code exactly.
