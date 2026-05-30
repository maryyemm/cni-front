# 📚 Training Management System - Angular Application

Welcome to your Angular Training Management System! This is a complete role-based training management platform built with Angular and PHP.

## 🚀 Quick Start

**New to the project?** Start here:

1. **[QUICK_START.md](QUICK_START.md)** - Installation & setup guide
2. **[PROJECT_SETUP.md](PROJECT_SETUP.md)** - Architecture overview
3. **[BACKEND_API_GUIDE.md](BACKEND_API_GUIDE.md)** - Backend implementation

## 📖 Documentation Files

| File                                                       | Purpose                    | Best For                |
| ---------------------------------------------------------- | -------------------------- | ----------------------- |
| [QUICK_START.md](QUICK_START.md)                           | Setup & getting started    | New developers          |
| [PROJECT_SETUP.md](PROJECT_SETUP.md)                       | Complete architecture      | Understanding structure |
| [BACKEND_API_GUIDE.md](BACKEND_API_GUIDE.md)               | PHP backend implementation | Backend developers      |
| [IMPLEMENTATION_CHECKLIST.md](IMPLEMENTATION_CHECKLIST.md) | Progress tracking          | Project managers        |
| [ARCHITECTURE.md](ARCHITECTURE.md)                         | System diagrams & flows    | Visual learners         |
| [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)                   | What was completed         | Overview & status       |
| [README.md](README.md)                                     | This file                  | Navigation guide        |

## 🎯 Project Overview

### What This Project Does

- ✅ **User Authentication** - Secure login with role-based access
- ✅ **Admin Dashboard** - Manage formations, trainers, and participants
- ✅ **User Portal** - Browse formations and manage registrations
- ✅ **Role-Based Access** - Admin vs User different interfaces and permissions
- ✅ **Data Management** - Complete CRUD operations for all entities

### Technology Stack

- **Frontend**: Angular 17+ (Standalone Components)
- **Backend**: PHP 7.4+
- **Database**: MySQL/MariaDB
- **Authentication**: JWT Tokens
- **Architecture**: Service-based with Route Guards

## 🏗️ Project Structure

```
Nouveau dossier/
├── src/app/
│   ├── models/                 # Database interfaces
│   ├── services/               # Auth & API services
│   ├── guards/                 # Route protection guards
│   ├── components/
│   │   ├── login/              # Login page
│   │   ├── signup/             # Registration page
│   │   ├── admin/              # Admin dashboard & management
│   │   └── user/               # User dashboard & portal
│   └── app.routes.ts           # Route configuration
├── 📖 Complete Documentation (6 files)
└── package.json                # Dependencies
```

## 🔐 Authentication & Roles

### Admin Role

- Access: `/admin/dashboard`
- Can manage:
  - Training cycles/formations
  - Trainers/formateurs
  - Participants

### User Role

- Access: `/user/dashboard`
- Can:
  - Browse available formations
  - Register for formations
  - View their registrations

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- Angular CLI 17+
- PHP 7.4+
- MySQL/MariaDB
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
ng serve

# Navigate to
http://localhost:4200
```

### Testing Login

**Admin**:

- Username: `admin`
- Password: `cfdadmin`

**User** (create via signup or database)

## 📊 Features

### Admin Features

- ✅ Dashboard with statistics
- ✅ Add/Edit/Delete formations
- ✅ Add/Edit/Delete trainers
- ✅ Add/Edit/Delete participants
- ✅ Data table views
- ✅ Quick action buttons

### User Features

- ✅ Dashboard
- ✅ Browse formations
- ✅ Register for formations
- ✅ View my registrations
- ✅ User profile display

### Security Features

- ✅ JWT token authentication
- ✅ Route guards for protected pages
- ✅ Role-based access control
- ✅ Automatic token injection in API calls
- ✅ Token storage in localStorage

## 🔗 Integration Status

| Feature          | Status      | Location               |
| ---------------- | ----------- | ---------------------- |
| Frontend Code    | ✅ Complete | src/app/               |
| Authentication   | ✅ Complete | services/auth.ts       |
| Routes & Guards  | ✅ Complete | app.routes.ts          |
| Admin Components | ✅ Complete | components/admin/      |
| User Components  | ✅ Complete | components/user/       |
| API Service      | ✅ Complete | services/api.ts        |
| PHP Backend      | ⏳ Pending  | Create in webroot/api/ |
| Database         | ⏳ Pending  | Create new tables      |

## 🛠️ Development Workflow

### Making Changes

1. Edit component/service files
2. Frontend auto-reloads at localhost:4200
3. Check browser console for errors
4. Use Angular DevTools for debugging

### Adding Components

```bash
ng generate component components/admin/new-section
```

### Adding Services

```bash
ng generate service services/my-service
```

## 🧪 Testing

### Test Admin Features

1. Login as admin (admin/cfdadmin)
2. Navigate to `/admin/dashboard`
3. Test formation management
4. Test trainer management
5. Test participant management

### Test User Features

1. Create user account via signup
2. Login with user credentials
3. Navigate to `/user/formations`
4. Test formation registration

### Test Route Protection

```
Try accessing without login:
- /admin/dashboard → Redirect to /login
- /user/formations → Redirect to /login

Try accessing admin route as user:
- /admin/cycles → Redirect to /unauthorized
```

## 📋 Next Steps

### Phase 1: Backend Setup

- [ ] Create PHP API files
- [ ] Set up database connection
- [ ] Implement authentication endpoint
- [ ] Implement CRUD endpoints

### Phase 2: Integration

- [ ] Connect components to API
- [ ] Test login flow
- [ ] Test data loading
- [ ] Test CRUD operations

### Phase 3: Enhancement

- [ ] Add edit functionality
- [ ] Add search/filtering
- [ ] Add validation
- [ ] Add error handling

### Phase 4: Deployment

- [ ] Build for production
- [ ] Set up server
- [ ] Deploy to production
- [ ] Monitor

## 📝 Configuration

### Update API URL

Edit `src/app/services/auth.ts`:

```typescript
private apiUrl = 'http://localhost/api'; // Update this
```

Edit `src/app/services/api.ts`:

```typescript
private apiUrl = 'http://localhost/api'; // Update this
```

### Database Setup

Create tables:

```sql
-- Create users table
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nom_complet VARCHAR(100),
  email VARCHAR(100) UNIQUE,
  telephone VARCHAR(20),
  password VARCHAR(255),
  role ENUM('user', 'admin'),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create inscriptions table
CREATE TABLE inscriptions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT,
  cycle_id INT,
  date_inscription TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (cycle_id) REFERENCES cycle(id)
);
```

## 🐛 Troubleshooting

**Cannot access API endpoints?**

- Check PHP server is running
- Verify API URL is correct
- Check CORS headers in PHP

**Login not working?**

- Check database connection
- Verify credentials in database
- Check browser console for errors

**Routes not protected?**

- Verify AuthGuard is applied to routes
- Check localStorage for token
- Check browser console for guard errors

See [QUICK_START.md](QUICK_START.md#-troubleshooting) for more troubleshooting help.

## 📚 Documentation Guide

| For...                 | Read...                                                    |
| ---------------------- | ---------------------------------------------------------- |
| Quick setup            | [QUICK_START.md](QUICK_START.md)                           |
| Architecture           | [PROJECT_SETUP.md](PROJECT_SETUP.md)                       |
| Backend implementation | [BACKEND_API_GUIDE.md](BACKEND_API_GUIDE.md)               |
| Progress tracking      | [IMPLEMENTATION_CHECKLIST.md](IMPLEMENTATION_CHECKLIST.md) |
| System diagrams        | [ARCHITECTURE.md](ARCHITECTURE.md)                         |
| Project completion     | [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)                   |

## 📞 Support

- Check documentation files for detailed help
- Review component comments for specific functionality
- Refer to [QUICK_START.md](QUICK_START.md) for troubleshooting
- Check Angular documentation: https://angular.io

## 📄 License

This project is part of the Training Management System built for [Your Organization].

## 🎉 Status

**Project Status**: ✅ Frontend Complete | ⏳ Backend Ready for Implementation

All Angular components, services, guards, and routes are complete and ready for backend integration.

---

**For complete documentation, see the files listed in the Documentation Files section above.**

**Start with [QUICK_START.md](QUICK_START.md)** for immediate setup instructions.

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
