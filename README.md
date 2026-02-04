# 🏛️ CivicWatch - Community Issue Reporting Platform

A modern, full-stack civic engagement platform built with React, TypeScript, and Firebase. Empowers citizens to report and track community issues while enabling administrators to manage and resolve them efficiently.

![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=flat&logo=firebase&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat&logo=tailwind-css&logoColor=white)

---

## ✨ Features

### 🙋 For Citizens
- **Easy Issue Reporting** - Report potholes, streetlight issues, or any civic problem
- **Photo Upload** - Attach images to document issues
- **Real-time Updates** - Get instant notifications when issues are updated
- **Upvoting System** - Show support for important community issues
- **Comment & Discuss** - Engage with other citizens about local issues
- **Status Tracking** - Track progress from "Pending" to "Resolved"

### 👨‍💼 For Administrators
- **Admin Dashboard** - Manage all reported issues in one place
- **Department Assignment** - Route issues to appropriate departments
- **Status Management** - Update issue status (pending, in progress, resolved)
- **User Management** - Manage user roles and permissions
- **Audit Trail** - Track all changes with issue events

### 🔐 Authentication
- Email/Password signup & login
- Google OAuth integration
- Role-based access control (Citizen, Admin, Authority)
- Secure session management

### 🔄 Real-time Features
- Live issue updates using Firestore real-time listeners
- Real-time comment notifications
- Instant upvote count synchronization
- Event-driven UI updates via Firestore onSnapshot

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Bun (optional, for running the start script)


### Installation

1. **Clone the repository**
   ```bash
   git clone <YOUR_GIT_URL>
   cd open-civic-main
   ```

2. **Install dependencies**
   
   **Frontend:**
   ```bash
   npm install
   ```
   
   **Backend:**
   ```bash
   cd server
   npm install
   ```

### 🏃‍♂️ How to Run (Start the Website)

You need to run **two separate terminals** (one for the backend, one for the frontend).

**Terminal 1: Start the Backend Server**
```bash
cd server
npm run dev
```
*You should see "Server is running on port 5000"*

**Terminal 2: Start the Frontend Website**
```bash
# In the main project folder
npm run dev
```
*You should see "Local: http://localhost:8080"*

### ⚡ Quick Start (Windows)
We have included helper scripts to make starting the project easier:
1. Double click `start-backend.bat` to start the server.
2. Double click `start-frontend.bat` to start the website.

### 🌐 How to Load the Website

1. Open your browser and go to: **[http://localhost:8080](http://localhost:8080)**
2. Log in with one of the default accounts:

| Role | Email | Password |
|------|-------|----------|
| **Admin** | `admin@civic.local` | `admin123` |
| **Citizen** | `user@example.com` | *(Register a new account)* |
| **Anonymous** | *(No login required to view public issues)* | |

---

## 📚 Documentation

- **[Firebase Setup Guide](FIREBASE_SETUP.md)** - Complete Firebase configuration with Google OAuth
- **[Quick Reference](QUICK_REFERENCE.md)** - API usage, database schema, and common patterns

---

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool & dev server
- **React Router** - Client-side routing
- **Tailwind CSS** - Utility-first CSS
- **shadcn/ui** - Beautiful component library
- **Radix UI** - Accessible primitives
- **React Hook Form** - Form management
- **date-fns** - Date utilities
- **Lucide React** - Icon library

### Backend
- **Node.js & Express** - REST API Server
- **SQLite** - Local database for issues and data
- **Multer** - File upload handling
- **JWT** - Authentication (Local strategy with hybrid Firebase support for legacy)

---

## 📁 Project Structure

```
open-civic-main/
├── src/
│   ├── components/       # React components
│   │   └── ui/          # shadcn/ui components
│   ├── pages/           # Page components
│   │   ├── Index.tsx    # Home page
│   │   ├── Report.tsx   # Report issue
│   │   ├── Issues.tsx   # Browse issues
│   │   ├── IssueDetail.tsx
│   │   ├── Admin.tsx    # Admin dashboard
│   │   ├── Login.tsx
│   │   └── Signup.tsx
│   ├── contexts/        # React contexts
│   │   └── AuthContext.tsx
│   ├── integrations/    # Service integrations
│   │   ├── firebase/    # Firebase config
│   │   ├── issueService.ts
│   │   ├── adminService.ts
│   │   └── emailService.ts
│   ├── lib/             # Utilities
│   └── utils/           # Helper functions
├── server/              # Express backend
│   ├── server.js        # API server
│   ├── database.js      # SQLite setup
│   └── civic.db         # Local database
├── ADMIN_SETUP.md       # Admin setup instructions
└── README.md            # This file
```

---

## 🗄️ Data Model

### SQLite Database (Local Backend)
The primary data storage uses SQLite with the following tables:

- **users** – User profiles, authentication, and roles
- **issues** – Reported civic issues with location and status
- **comments** – Issue discussions and community engagement
- **upvotes** – Issue endorsements and priority voting

### Firebase Integration
- **Firebase Authentication** – User authentication with email/password and Google OAuth
- **Firebase Storage** – Image uploads for issue documentation (hybrid support)

---

## 🔐 Security & Access Control

- **JWT Authentication** – Secure token-based auth for API requests
- **Firebase Authentication** – Hybrid support for Google OAuth and email/password
- **Password Hashing** – Bcrypt with salt rounds for secure credential storage
- **Role-based Access Control** – Enforced at API endpoints (admin, citizen roles)
- **Input Validation** – Server-side validation and sanitization
- **File Upload Security** – 5MB limit with type validation via Multer
- **CORS Protection** – Configured cross-origin resource sharing
- **HTTPS Enforcement** – Required when deployed to production hosting

---

## 📸 Screenshots

*(Add screenshots of your app here)*

---

## 🧪 Available Scripts

```bash
# Frontend
npm run dev          # Start Vite dev server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint

# Backend (from server/ directory)
npm run dev          # Start Express server with nodemon
npm start            # Start Express server
```

---

## 🌐 Deployment

### Vercel (Recommended)
1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy!

### Netlify
1. Connect to your Git repository
2. Build command: `npm run build`
3. Publish directory: `dist`
4. Add environment variables

### Other Platforms
The app is a standard Vite/React SPA and can be deployed to any static hosting service.

**Don't forget to:**
- Configure Firebase Authentication redirect domains
- Enable Google OAuth in Firebase Console
- Set production environment variables (Firebase config, API keys)
- Deploy backend server separately (e.g., Railway, Render, Heroku)

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 🙏 Acknowledgments

- [shadcn/ui](https://ui.shadcn.com) - Beautiful component library
- [Firebase](https://firebase.google.com) - Backend & authentication
- [Tailwind CSS](https://tailwindcss.com) - Styling framework
- [Radix UI](https://www.radix-ui.com) - Accessible components
- [Lucide](https://lucide.dev) - Icon library

---

## 📧 Support

Need help? 
- Check the [Admin Setup Guide](ADMIN_SETUP.md)
- Open an issue on GitHub
- Contact the maintainers

---

## 🎯 Roadmap

- [ ] AI-powered issue categorization
- [ ] Email notifications
- [ ] Mobile app (React Native)
- [ ] Map view with geolocation
- [ ] Analytics dashboard
- [ ] Multi-language support
- [ ] Department performance metrics
- [ ] Export to CSV/PDF
- [ ] Push notifications
- [ ] Dark mode

---

**Built with ❤️ by the CivicWatch team**
