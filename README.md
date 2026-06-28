# TechNova Leave & Attendance Portal - Frontend

This is the frontend client for the **TechNova Leave & Attendance Management System**. It is built using **React, Vite, and Framer Motion** to provide a fast, secure, and beautiful interface for employees, managers, and HR administrators.

---

## 1. Features

* **Authentication & Authorization:** Secure email-based login integrated with Redux state management.
* **Role-Based Dashboards:** Unique dashboard capabilities for `EMPLOYEE`, `MANAGER`, `HR`, and `ADMIN` roles.
* **Attendance Tracking:** Modern check-in/out interfaces with automatic business-hours calculation and late flagging.
* **Leave Management:** Apply for leaves (Casual, Medical, Paid), view balances, and review team requests (for managers).
* **KYC & Profile Management:** Formik & Yup validated profile forms for securely uploading KYC documents and managing passwords.
* **Animated UI:** Micro-animations and page transitions powered by `framer-motion` for a premium user experience.

---

## 2. Technology Stack

* **Framework:** React 18
* **Build Tool:** Vite
* **State Management:** Redux Toolkit
* **Routing:** React Router v6
* **Styling:** Emotion (Styled Components) & Vanilla CSS Variables (`index.css`)
* **Forms & Validation:** Formik & Yup
* **Animations:** Framer Motion
* **Notifications:** React Toastify
* **HTTP Client:** Axios (with automatic token injection via interceptors)

---

## 3. Getting Started

### Prerequisites
* **Node.js** (v18 or higher recommended)
* **npm** or **yarn**

### Installation
1. Clone the repository and navigate to the project directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

### Build for Production
To build the app for production, run:
```bash
npm run build
```
This generates a `dist` directory with static assets ready for deployment.

---

## 4. API Integration
The frontend automatically communicates with the Spring Boot microservices backend via the API Gateway. Ensure that your backend services and API Gateway (port `8080`) are running locally before attempting to log in.

The base API URL is configured in `src/utils/api.js`:
```javascript
baseURL: 'http://localhost:8080/api'
```
