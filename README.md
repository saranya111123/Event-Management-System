# EventMaster: Campus Event Management System 🎓

EventMaster is a powerful, premium **Progressive Web App (PWA)** designed to streamline campus event registrations, departmental management, and academic certification.

![EventMaster Hero Image](https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80)

## 🌟 Key Features

### 🏢 Central Administration (Super Admin)
- **Global Overview**: Track all events and registrations across the entire institution.
- **Bulk Management**: Generate student and staff accounts in seconds using bulk registration.
- **System Diagnostics**: Real-time health monitoring of database and server connectivity.
- **Institution Reports**: Export global participation data in CSV format.

### 🛡️ Departmental Management (Staff/Admin)
- **Event Creation**: Host departmental events with custom brochures and participant limits.
- **Certification Registry**: Upload and manage certificates for student participants.
- **Departmental Analytics**: Visualize participation trends specific to your department.

### 🎓 Student Portal
- **Discovery**: Browse upcoming campus events with a modern, responsive UI.
- **One-Click Registration**: Quick enrollment using academic credentials.
- **Certificate Vault**: Download verified certificates directly from the dashboard.

## 🚀 Tech Stack

- **Frontend**: Vanilla HTML5, CSS3 (Glassmorphism & Modern UI), Javascript (ES6+)
- **Backend**: Node.js & Express.js
- **Database**: MySQL (Self-healing schema initialization)
- **PWA**: Service Workers (Offline caching), Web Manifest (Installable on iOS/Android)

## 🛠️ Local Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/Rexy78/event-management-system.git
   cd event-management-system
   ```

2. **Install Dependencies**:
   ```bash
   cd backend
   npm install
   ```

3. **Configure Environment**:
   Create a `.env` file in the `backend` folder:
   ```env
   PORT=5000
   MYSQL_URL=mysql://user:pass@host:port/database
   JWT_SECRET=your_secret_key
   ```

4. **Run the Server**:
   ```bash
   npm start
   ```

## ☁️ Deployment (Railway)

This project is optimized for **Railway.app**.

1. Connect your GitHub repository to Railway.
2. Link a **MySQL** database service.
3. Reference the `MYSQL_URL` in your web service variables.
4. Deployment will be automatic via the included `railway.toml`.

## 🌉 Data Migration

To move your local data to the cloud, use the included migration tool:
```bash
node backend/migrate_data.js
```

## 📄 License

This project is developed for institutional event management. All rights reserved.
