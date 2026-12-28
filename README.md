# ♻️ GreenCycle — Frontend

**Smart Waste Collection & Recycling Platform**

GreenCycle is a smart waste collection and recycling management platform designed to make waste management more efficient, organized, and accessible.

The platform connects households and businesses with waste management operators, allowing customers to request waste collection services while administrators and operators manage collection activities, waste categories, and recycling operations.

This repository contains the frontend application of GreenCycle, providing a responsive and user-friendly interface for customers, operators, and administrators.

---

## 🌐 Live Demo

- **Live Application:** [GreenCycle](https://your-greencycle-domain.vercel.app)
- **Backend API:** [GreenCycle API](https://your-greencycle-backend.vercel.app)

---

## 📌 Project Overview

GreenCycle provides three role-based dashboards with dedicated functionality.

| Role | Dashboard Responsibilities |
|---|---|
| Admin | Manage users, operators, categories, service areas, and overall platform activities. |
| Operator | View assigned collection requests and manage collection operations. |
| Customer | Request waste collection and track collection activities. |

### Core Features

- Responsive and modern user interface.
- Role-based dashboards.
- Customer registration and login.
- Google OAuth authentication.
- Protected routes and dashboard access.
- Waste collection request management.
- Waste category browsing.
- Service area information.
- Collection status tracking.
- Admin and Operator management interfaces.
- Reusable UI components.
- Toast notifications and form validation.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 16 | React framework |
| React 19 | UI development |
| TypeScript | Type-safe development |
| Tailwind CSS 4 | Styling |
| shadcn/ui | Reusable UI components |
| Better Auth | Authentication |
| Sonner | Toast notifications |
| React Hook Form | Form management |
| Zod | Form validation |
| Lucide React | Icons |

---

## 🎨 Design System

GreenCycle uses a Midnight Green color palette inspired by sustainability, nature, and environmental awareness.

### Color Palette

| Color | Hex Code | Usage |
|---|---|---|
| Dark Green | `#052E16` | Dark sections |
| Primary Green | `#14532D` | Primary theme |
| Button Green | `#166534` | Buttons and links |
| Light Green | `#BBF7D0` | Highlights |
| White | `#FFFFFF` | Cards and surfaces |
| Background | `#F8FAFC` | Page background |
| Text | `#1E293B` | Main text |

### UI Principles

- Clean and professional layouts.
- Responsive design across devices.
- Consistent spacing and typography.
- Reusable components.
- Accessible navigation and interactions.
- Subtle animations and transitions.
- Consistent environmental branding.

---

## 🏗️ Application Architecture

The frontend follows a modular and component-based architecture.

### Application Flow

```mermaid
flowchart TD
    A[User] --> B[Next.js Application]
    B --> C{Authentication}
    C -->|Not Authenticated| D[Login / Register]
    C -->|Authenticated| E{User Role}
    E -->|Admin| F[Admin Dashboard]
    E -->|Operator| G[Operator Dashboard]
    E -->|Customer| H[Customer Dashboard]
    F --> I[Backend REST API]
    G --> I
    H --> I
    I --> J[(MongoDB Atlas)]
```

### Frontend Architecture

```mermaid
flowchart TB
    A[GreenCycle Frontend] --> B[App Router]
    A --> C[Components]
    A --> D[Services]
    A --> E[Hooks]
    A --> F[Utilities]

    B --> B1[Public Pages]
    B --> B2[Auth Pages]
    B --> B3[Dashboard Pages]

    C --> C1[Shared Components]
    C --> C2[UI Components]
    C --> C3[Dashboard Components]

    D --> D1[API Client]
    D --> D2[Authentication]

    E --> E1[Custom Hooks]

    F --> F1[Helpers]
    F --> F2[Constants]
    F --> F3[Types]
```

---

## 📂 Project Structure

The application uses the Next.js App Router and a modular folder structure.

```text
frontend/
│
├── public/
│
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── page.tsx
│   │   │   ├── about/
│   │   │   ├── services/
│   │   │   └── categories/
│   │   │
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   └── register/
│   │   │
│   │   ├── dashboard/
│   │   ├── operator/
│   │   ├── admin/
│   │   │
│   │   ├── layout.tsx
│   │   └── globals.css
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── shared/
│   │   ├── public/
│   │   └── dashboard/
│   │
│   ├── lib/
│   │   ├── auth.ts
│   │   ├── auth-client.ts
│   │   └── utils.ts
│   │
│   ├── services/
│   ├── hooks/
│   ├── types/
│   └── utils/
│
├── docs/
├── .env.example
├── .gitignore
├── components.json
├── next.config.ts
├── package.json
├── tsconfig.json
└── README.md
```

*Note: This is an architectural overview. The exact directory structure may evolve as features are implemented.*

---

## 🌐 Application Sections

### 1. Public Pages

Public pages are accessible without authentication.

| Page | Description |
|---|---|
| Home | Introduces GreenCycle and its services. |
| About Us | Provides information about the platform. |
| Services | Explains waste collection services. |
| Categories | Displays available waste categories. |
| Login | Allows existing users to authenticate. |
| Register | Allows new customers to register. |

### 2. Authentication Pages

GreenCycle supports:

- Email and password registration.
- Email and password login.
- Google OAuth login.
- Form validation.
- Success and error notifications.
- Role-based dashboard redirection.

Public registration is available for Customers only.

### 3. Customer Dashboard

Customers can:

- View their dashboard overview.
- Create waste collection requests.
- View their collection requests.
- Track collection request statuses.
- Manage their profile.

### 4. Operator Dashboard

Operators can:

- View assigned collection requests.
- Access collection details.
- Update collection progress.
- Manage assigned collection activities.

### 5. Admin Dashboard

Administrators can:

- View platform statistics.
- Manage users.
- Create and manage operators.
- Manage waste categories.
- Manage service areas.
- Monitor collection requests.
- Oversee platform operations.

---

## 🔐 Authentication & Route Protection

GreenCycle uses Better Auth for authentication.

The frontend communicates with the backend authentication system and provides protected dashboard navigation.

### Role-Based Route Access

| Route | Access |
|---|---|
| `/login` | Public |
| `/register` | Public |
| `/dashboard` | Customer |
| `/operator/dashboard` | Operator |
| `/admin/dashboard` | Admin |
| `/admin/operators` | Admin |

### Security Rules

- Unauthenticated users are redirected to the login page when accessing protected pages.
- Customers cannot access Admin or Operator dashboards.
- Operators cannot access Admin dashboards.
- Admin-only pages require Admin authorization.
- Authenticated users are redirected to their respective dashboards when appropriate.
- Role authorization must also be enforced by the backend.

**Important:** Frontend route protection is not a replacement for backend authorization. All sensitive operations must be independently protected by the backend API.

---

## 🔗 Backend Integration

The frontend communicates with the GreenCycle backend through RESTful APIs.

### Communication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend API
    participant D as MongoDB

    U->>F: Perform an action
    F->>B: Send API request
    B->>B: Authenticate & Authorize
    B->>D: Execute database operation
    D-->>B: Return data
    B-->>F: JSON response
    F-->>U: Update UI
```

### API Integration

The frontend uses a centralized API client and modular service functions to communicate with the backend.

API operations include:

- User management.
- Waste category management.
- Service area management.
- Collection request management.
- Collection assignments.
- Recycling operations.

---

## 🚀 Getting Started

Follow these steps to run the frontend locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Git

### 1. Clone the Repository

```bash
git clone <YOUR_FRONTEND_REPOSITORY_URL>
```

### 2. Navigate to Frontend

```bash
cd GreenCycle/frontend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the frontend root directory.

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Use the exact environment variable names required by the application's configuration.

Never expose private secrets using `NEXT_PUBLIC_` environment variables.

### 5. Run Development Server

```bash
npm run dev
```

The frontend will be available at:

```text
http://localhost:3000
```

---

## 📦 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the development server. |
| `npm run build` | Builds the production application. |
| `npm run start` | Starts the production server. |
| `npm run lint` | Runs linting if configured. |

---

## 📱 Responsive Design

GreenCycle is designed to provide a consistent experience across:

- Desktop computers.
- Laptops.
- Tablets.
- Mobile devices.

Navigation, dashboard layouts, forms, tables, and interactive components are designed to adapt to different screen sizes.

---

## ⚙️ Development Principles

The frontend follows these principles:

- **Component Reusability:** Build reusable UI components.
- **Modular Architecture:** Organize features into independent modules.
- **Type Safety:** Use TypeScript throughout the application.
- **Separation of Concerns:** Separate UI, API services, and business-related logic.
- **Responsive Design:** Support multiple screen sizes.
- **Consistency:** Maintain a unified design system.
- **Maintainability:** Keep code clean and organized.
- **User Experience:** Provide clear feedback and intuitive navigation.

---

## 🚢 Deployment

The frontend is designed to be deployed on Vercel.

### Deployment Checklist

- Configure production environment variables.
- Set the production backend API URL.
- Configure Better Auth's trusted origins as required.
- Update Google OAuth authorized origins and redirect URLs.
- Ensure backend CORS allows the production frontend domain.
- Verify authentication and role-based navigation.
- Test API communication.
- Run a production build before deployment.

---

## 👨‍💻 Project Information

**Project Name:** GreenCycle

**Project Type:** Smart Waste Collection & Recycling Platform

**Frontend Framework:** Next.js

**UI Library:** React

**Language:** TypeScript

**Styling:** Tailwind CSS

**Authentication:** Better Auth

**Backend:** Express.js, TypeScript

**Database:** MongoDB Atlas

**User Roles:** Admin, Operator, Customer

---

## 📄 License
