# 🏢 Geo-Fenced AI Attendance System - Admin Dashboard

![Project Logo](https://github.com/Hamza-Zehri/geo-fenced-ai-attendance-admin/raw/main/src/assets/bannerlogo.PNG)

A premium, real-time administrative portal for managing employees, monitoring attendance, and configuring geo-fence parameters with a modern AI-driven approach.

## 🌟 Key Features

### 👥 Employee Management
- **Centralized Control**: Add, edit, and delete employee profiles with profile image support.
- **Account Security**: Freeze or reactivate employee accounts instantly to control mobile access.
- **Identity Verification**: Manage face profile images used for mobile AI verification.

### 📍 Geo-Fence & Security
- **Dynamic Configuration**: Set office coordinates and allowed radius directly from the map.
- **Precision Tracking**: Ensure employees are physically present at the office location.
- **Office Timings**: Configure work shifts and grace periods for automated lateness tracking.

### 📊 Advanced Data Analytics
- **Live Activity Feed**: Real-time stream of employee check-ins and logins.
- **Interactive Visuals**: Beautifully rendered Recharts for weekly and monthly attendance trends.
- **Detailed Logs**: Filterable attendance history with entry/exit timestamps and location validation.

### 📄 Professional Reporting
- **Multi-Format Export**: Generate professional reports in **PDF** or **Excel** formats.
- **Data Filtering**: Export specific date ranges or department-wise attendance logs.

## 🛠️ Tech Stack
- **Frontend**: React 19 + Vite
- **Styling**: Tailwind CSS (Glassmorphic & Premium UI)
- **Database**: Firebase Firestore (Real-time Sync)
- **Maps**: React Leaflet / OpenStreetMap
- **Charts**: Recharts (Responsive & Dynamic)

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- Firebase Project setup

### Installation
1. Clone the repository.
2. Navigate to the `admin-dashboard` directory.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Create a `.env` file with your Firebase configuration:
   ```env
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
   ...
   ```
5. Run the development server:
   ```bash
   npm run dev
   ```

---

## 📱 Related Projects
- **[Mobile Attendance App](https://github.com/Hamza-Zehri/geo-fenced-ai-attendance-mobile)**: The AI-powered mobile client for employees.

---

## 🕒 Features Highlights
- **Real-time Clock**: Precision-synced dashboard clock.
- **Responsive Design**: Fully optimized for desktop and mobile browsers.
- **Proactive Alerts**: Immediate visual feedback for geo-fence violations.
