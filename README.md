# CareerTrack – Smart Job Application & Placement Management System

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) application for tracking job applications, interviews, and preparation tasks. Built as a technical assessment for Frigga Cloud Software Developer Intern position.

## 🚀 Features

### Authentication & Security
- **User Registration & Login** with JWT-based authentication
- **Secure Password Hashing** using bcryptjs
- **Protected Routes** - all private data scoped to authenticated user
- **Password Change** functionality with current password verification
- **Profile Management** - update name and email

### Job Application Management
- **Full CRUD Operations** for job applications
- **Rich Application Data**: company, role, location, job type, salary range, job description, job URL, status, dates, notes
- **Status Tracking**: Applied → Assessment → Interview → Selected/Rejected
- **Search & Filtering**: search by company/role/location, filter by status and job type
- **Sorting & Pagination**: sort by date, company; paginated results (10 per page)
- **Data Isolation**: users only see their own applications

### Interview Management
- **Schedule & Track Interviews** linked to applications
- **Interview Details**: round, date, time, duration, type (Video/Phone/In-person), meeting link, location
- **Status Tracking**: Scheduled → Completed/Cancelled/Rescheduled
- **Upcoming Interviews** filter
- **Search, Filter, Sort, Pagination**

### Preparation Task Management
- **Task Creation** linked to applications or interviews (or standalone)
- **Priority Levels**: Low, Medium, High, Critical
- **Categories**: Research, Technical, Behavioral, System Design, Company, Other
- **Due Dates** with overdue/upcoming indicators
- **Completion Tracking** with timestamps
- **Search, Filter, Sort, Pagination**

### Dashboard & Analytics
- **Statistics Cards**: Total Applications, Interviews, Assessments, Offers, Rejections
- **Status Distribution Chart** (Pie chart using Recharts)
- **Recent Applications** quick view
- **Responsive Design** for all screen sizes

### UI/UX Features
- **Modern SaaS Dashboard** with navy/blue professional theme
- **Collapsible Sidebar Navigation** with user profile
- **Top Navigation Bar** with notifications, user menu, theme toggle
- **Loading States**, Empty States, Confirmation Dialogs
- **Toast Notifications** for success/error messages
- **Responsive Layout** (mobile-first, breakpoints at 1024px, 800px, 560px)
- **Accessible Components** with proper ARIA attributes
- **Dark/Light Mode** toggle with persistence

## 🛠 Tech Stack

### Backend
- **Node.js** + **Express.js** - RESTful API server
- **MongoDB Atlas** + **Mongoose** - Database & ODM
- **JWT** (jsonwebtoken) - Authentication
- **bcryptjs** - Password hashing
- **cors** - Cross-origin resource sharing
- **dotenv** - Environment configuration

### Frontend
- **React 19** + **Vite** - Modern React build tool
- **React Router v7** - Client-side routing
- **Axios** - HTTP client with interceptors
- **Recharts** - Data visualization
- **Lucide React** - Beautiful icons
- **CSS Modules/Custom Properties** - Styling

### Testing
- **Jest** + **Supertest** - Backend API testing

## 📁 Project Structure

```
CareerTrack/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── assets/         # Static assets
│   │   ├── components/     # Reusable UI components
│   │   │   ├── ui/         # Base UI components (Button, Input, Card, etc.)
│   │   │   ├── ConfirmDialog.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   ├── context/        # React Context providers
│   │   │   ├── AuthContext.jsx
│   │   │   ├── ToastContext.jsx
│   │   ├── hooks/          # Custom hooks
│   │   ├── layouts/        # Page layouts
│   │   │   ├── MainLayout.jsx
│   │   │   ├── AuthLayout.jsx
│   │   ├── pages/          # Page components
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Applications.jsx
│   │   │   ├── ApplicationForm.jsx
│   │   │   ├── Interviews.jsx
│   │   │   ├── InterviewForm.jsx
│   │   │   ├── PreparationTasks.jsx
│   │   │   ├── TaskForm.jsx
│   │   │   ├── Profile.jsx
│   │   ├── services/       # API services
│   │   │   ├── api.js
│   │   ├── utils/          # Utility functions
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── index.css       # Global styles
│   │   ├── App.css
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── .env
├── server/                 # Express backend
│   ├── config/             # Configuration files
│   ├── controllers/        # Route controllers (future expansion)
│   ├── middleware/
│   │   ├── auth.js         # JWT authentication middleware
│   ├── models/
│   │   ├── User.js
│   │   ├── Application.js
│   │   ├── Interview.js
│   │   ├── PreparationTask.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── applicationRoutes.js
│   │   ├── interviewRoutes.js
│   │   ├── preparationTaskRoutes.js
│   ├── __tests__/          # Jest test files
│   │   ├── setup.js
│   │   ├── auth.test.js
│   │   ├── application.test.js
│   │   ├── interview.test.js
│   │   ├── preparationTask.test.js
│   ├── server.js
│   ├── package.json
│   └── .env
└── README.md
```

## 🔧 Environment Variables

### Server (.env)
```env
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
```

### Client (.env)
```env
VITE_API_URL=http://localhost:5000/api
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- MongoDB Atlas account (or local MongoDB)
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd CareerTrack
   ```

2. **Install server dependencies**
   ```bash
   cd server
   npm install
   ```

3. **Install client dependencies**
   ```bash
   cd ../client
   npm install
   ```

4. **Configure environment variables**
   ```bash
   # Server
   cd ../server
   cp .env.example .env
   # Edit .env with your MongoDB URI and JWT secret

   # Client
   cd ../client
   cp .env.example .env
   # Edit .env if API URL differs
   ```

5. **Start development servers**

   Terminal 1 (Backend):
   ```bash
   cd server
   npm run dev
   ```

   Terminal 2 (Frontend):
   ```bash
   cd client
   npm run dev
   ```

6. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000/api
   - Health Check: http://localhost:5000/api/health

## 📚 API Documentation

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/profile` | Get current user profile |
| PUT | `/api/auth/profile` | Update user profile |
| PUT | `/api/auth/password` | Change password |

### Applications
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/applications` | Create application |
| GET | `/api/applications` | List applications (with query params) |
| GET | `/api/applications/:id` | Get single application |
| PUT | `/api/applications/:id` | Update application |
| DELETE | `/api/applications/:id` | Delete application |

**Query Parameters for GET /api/applications:**
- `search` - Search by company, role, location
- `status` - Filter by status (Applied, Assessment, Interview, Selected, Rejected)
- `jobType` - Filter by job type
- `sort` - Sort field (createdAt, -createdAt, appliedDate, -appliedDate, company, -company)
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10, max: 100)

### Interviews
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/interviews` | Schedule interview |
| GET | `/api/interviews` | List interviews |
| GET | `/api/interviews/:id` | Get single interview |
| PUT | `/api/interviews/:id` | Update interview |
| DELETE | `/api/interviews/:id` | Delete interview |

**Query Parameters for GET /api/interviews:**
- `search` - Search by company, round, notes
- `status` - Filter by status (Scheduled, Completed, Cancelled, Rescheduled)
- `type` - Filter by type (Phone, Video, In-person, Technical, HR, Other)
- `applicationId` - Filter by application
- `upcoming` - Only upcoming interviews (true/false)
- `sort` - Sort field (date, -date, company, -company, createdAt, -createdAt)
- `page` - Page number
- `limit` - Items per page

### Preparation Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/preparation-tasks` | Create task |
| GET | `/api/preparation-tasks` | List tasks |
| GET | `/api/preparation-tasks/:id` | Get single task |
| PUT | `/api/preparation-tasks/:id` | Update task |
| DELETE | `/api/preparation-tasks/:id` | Delete task |

**Query Parameters for GET /api/preparation-tasks:**
- `search` - Search by title, description
- `status` - Filter by status (pending, completed)
- `priority` - Filter by priority (Low, Medium, High, Critical)
- `category` - Filter by category
- `applicationId` - Filter by application
- `interviewId` - Filter by interview
- `overdue` - Only overdue tasks (true/false)
- `upcoming` - Only upcoming tasks (true/false)
- `sort` - Sort field (dueDate, -dueDate, priority, createdAt, -createdAt)
- `page` - Page number
- `limit` - Items per page

## 🧪 Testing

Run backend tests:
```bash
cd server
npm test
```

Run tests with coverage:
```bash
cd server
npm run test:coverage
```

### Test Coverage Areas
- ✅ User registration, login, invalid credentials
- ✅ Unauthorized access protection
- ✅ CRUD operations for all entities
- ✅ Data isolation (users only access own data)
- ✅ Search, filtering, sorting, pagination
- ✅ Input validation
- ✅ Password change with verification

## 🎨 UI/UX Design Decisions

### Color Palette
- **Primary Navy**: `#142344` - Main brand color
- **Primary Blue**: `#4568d5` - Interactive elements
- **Success Green**: `#209b65` - Selected/Completed states
- **Warning Orange**: `#d98427` - Interview/Assessment states
- **Danger Red**: `#df5252` - Rejected/Error states
- **Background**: `#f5f7fc` - Page background
- **Surface**: `#ffffff` - Card backgrounds

### Typography
- **Headings**: Plus Jakarta Sans (weights 700-800)
- **Body**: DM Sans (weights 400-600)
- **Monospace**: System UI for code/technical data

### Spacing System
- Base unit: 4px
- Consistent spacing scale: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64px

### Components
- **Cards** with subtle shadows and hover effects
- **Buttons** with gradient primary, outlined secondary, danger variants
- **Form Inputs** with floating labels, validation states
- **Badges** for status/priority/category with semantic colors
- **Tables** with hover rows, responsive horizontal scroll
- **Modals/Dialogs** with focus trapping, ESC to close

## 🔒 Security Considerations

1. **Password Security**: bcrypt with 10 salt rounds
2. **JWT Tokens**: 1-day expiry, secure secret
3. **Input Validation**: Server-side validation on all endpoints
4. **Data Isolation**: Every query scoped to authenticated user
5. **NoSQL Injection Prevention**: Mongoose schema validation
6. **CORS Configuration**: Restricted to frontend origin in production
7. **Environment Variables**: No secrets in codebase
8. **HTTPS Ready**: Configure for production deployment

## 📱 Responsive Breakpoints

| Breakpoint | Target Devices |
|------------|----------------|
| 1150px+ | Desktop (full sidebar) |
| 1024px | Tablet landscape (collapsible sidebar) |
| 800px | Tablet portrait (bottom nav) |
| 560px | Mobile (stacked layout) |
| 370px | Small mobile |

## 🚧 Limitations & Future Improvements

### Current Limitations
- No email verification flow
- No password reset via email
- No file upload (resume, cover letter)
- No export functionality (PDF/CSV)
- No real-time notifications (WebSocket)
- No team/organization features
- Single MongoDB connection (no replica set config)

### Planned Enhancements
- [ ] Email verification & password reset
- [ ] Resume/Cover letter upload with cloud storage
- [ ] Application analytics & insights
- [ ] Interview reminders (email/push)
- [ ] Company research notes template
- [ ] Export to PDF/CSV
- [ ] Multi-user teams for referrals
- [ ] Integration with job boards (LinkedIn, Indeed)
- [ ] Mobile app (React Native)
- [ ] Advanced analytics dashboard

## 🤖 Code0 AI Development Experience

This project was developed with assistance from **Code0 (Claude Code)** - an AI-powered development environment. Here's how Code0 assisted:

### Code0-Assisted Activities

1. **Project Architecture & Planning**
   - Analyzed existing codebase structure
   - Designed complete MERN stack architecture
   - Planned database schemas with proper indexing

2. **Backend Development**
   - Generated Mongoose models with validation, indexes, timestamps
   - Created RESTful API routes with full CRUD operations
   - Implemented JWT authentication middleware
   - Added search, filter, sort, pagination to all list endpoints
   - Wrote comprehensive Jest + Supertest test suites (4 test files, 100+ test cases)

3. **Frontend Development**
   - Built React Context providers (Auth, Toast)
   - Created reusable UI component library (Button, Input, Select, Card, Badge, Modal, etc.)
   - Implemented responsive layouts (Sidebar, Navbar, MainLayout, AuthLayout)
   - Developed all pages: Login, Register, Dashboard, Applications, Interviews, Tasks, Profile
   - Integrated Recharts for data visualization
   - Added form validation, loading states, error handling

4. **UI/UX Design**
   - Designed professional navy/blue SaaS color palette
   - Created consistent spacing, typography, component system
   - Implemented dark/light mode with CSS custom properties
   - Ensured accessibility (ARIA, focus management, keyboard navigation)

5. **Code Quality & Best Practices**
   - Centralized error handling
   - Input sanitization and validation
   - Proper HTTP status codes
   - Data isolation enforcement
   - Clean component composition
   - Environment-based configuration

### Verification Required
While Code0 generated the implementation, the following should be independently verified:

- [ ] **MongoDB Connection**: Test with actual MongoDB Atlas cluster
- [ ] **JWT Secret**: Generate secure 32+ character secret for production
- [ ] **CORS Origins**: Configure for production frontend domain
- [ ] **Environment Variables**: All secrets in `.env`, not committed
- [ ] **Test Execution**: Run `npm test` in server directory
- [ ] **Build Process**: Run `npm run build` in client directory
- [ ] **API Endpoints**: Test all endpoints with Postman/curl
- [ ] **User Flows**: Complete registration → login → full CRUD cycles
- [ ] **Responsive Design**: Test on actual mobile devices
- [ ] **Accessibility**: Audit with axe/WAVE tools
- [ ] **Performance**: Check bundle size, API response times

## 📄 License

This project is created for the Frigga Cloud Software Developer Intern technical assessment.

## 👨‍💻 Author

Developed with ❤️ using Code0 AI assistance for the Frigga Cloud technical assessment.

---

**CareerTrack** - Turn applications into opportunities 🚀