# AIMMED - AI-Powered Medical Management System

![AIMMED Logo](https://via.placeholder.com/150x75?text=AIMMED)

## 🏥 Project Overview

**AIMMED** is a comprehensive, professional healthcare management system designed for doctors, nurses, and healthcare professionals. Built with modern web technologies, it provides a complete solution for medical practice management with advanced features for patient care, appointment scheduling, lab integration, and prescription management.

**Project URL**: https://lovable.dev/projects/df3c829a-50cf-4c72-a840-e6536daffa8a

## ✨ Key Features

### 👥 Patient Management
- Comprehensive patient records and history tracking
- Patient profile management with detailed medical information
- Smart patient search and filtering capabilities
- Printable patient cards for physical records

### 📅 Appointment Management
- Intelligent appointment scheduling system
- Automated reminder notifications via WhatsApp
- Calendar integration with conflict detection
- Appointment history and tracking

### 🧪 Lab Integration
- Unified lab system for seamless integration
- Lab request management and tracking
- Digital lab result management
- Communication tools with laboratory partners

### 💊 Smart Prescription Management
- AI-powered prescription system
- Drug interaction checking and warnings
- Medicine autocomplete with Indian medicine database
- Digital prescription generation and management

### 📋 Medical Records
- Complete electronic medical records (EMR)
- Document management and storage
- Medical history tracking and analysis
- Secure document viewer with multiple format support

### 🔒 Security & Authentication
- Role-based access control (Doctor, Nurse, Lab Technician, Admin)
- Secure user authentication with Supabase
- Data encryption and privacy protection
- Audit trails for all medical activities

### 🌐 Multi-language Support
- Internationalization (i18n) ready
- Support for multiple languages
- Localized content and interface

### 🔔 Notification System
- Real-time notifications for appointments
- WhatsApp integration for patient reminders
- System alerts and updates
- Customizable notification preferences

## 🛠️ Technology Stack

### Frontend
- **React 18** - Modern UI library
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and development server
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - Beautiful and accessible UI components
- **React Router DOM** - Client-side routing
- **React Hook Form** - Form management
- **Zod** - Schema validation

### Backend & Database
- **Supabase** - Backend-as-a-Service
- **PostgreSQL** - Robust relational database
- **Row Level Security (RLS)** - Data security
- **Edge Functions** - Serverless functions
- **Real-time subscriptions** - Live data updates

### Additional Libraries
- **Lucide React** - Beautiful icons
- **date-fns** - Date manipulation
- **Recharts** - Data visualization
- **jsPDF** - PDF generation
- **i18next** - Internationalization
- **Sonner** - Toast notifications

### Desktop App
- **Electron** - Cross-platform desktop applications
- **Capacitor** - Native app development
- **electron-builder** - Desktop app packaging

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # shadcn/ui components
│   ├── AppointmentManagement.tsx
│   ├── PatientManagement.tsx
│   ├── PrescriptionManagement.tsx
│   ├── UnifiedLabSystem.tsx
│   └── ...
├── data/               # Static data and constants
│   └── indianMedicines.ts
├── hooks/              # Custom React hooks
├── i18n/               # Internationalization files
├── integrations/       # External service integrations
│   └── supabase/       # Supabase configuration
├── lib/                # Utility functions
├── pages/              # Page components
│   ├── Auth.tsx        # Authentication page
│   ├── Dashboard.tsx   # Main dashboard
│   └── Index.tsx       # Landing page
└── main.tsx           # Application entry point

supabase/
├── functions/          # Edge functions
└── migrations/         # Database migrations

electron/               # Desktop app configuration
├── main.js            # Electron main process
└── preload.js         # Electron preload script
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- Git

### Installation

```bash
# Clone the repository
git clone <YOUR_GIT_URL>
cd <YOUR_PROJECT_NAME>

# Install dependencies
npm install

# Start development server
npm run dev
```

### Environment Setup
1. Set up Supabase project
2. Configure environment variables
3. Run database migrations
4. Start the development server

## 🔨 Available Scripts

```bash
# Development
npm run dev              # Start development server
npm run build           # Build for production

# Desktop App
npm run electron:dev    # Run desktop app in development
npm run electron:build  # Build desktop app
npm run electron:dist   # Create desktop installers

# Code Quality
npm run lint            # Run ESLint
npm run type-check      # TypeScript type checking
```

## 📱 Multi-Platform Support

### Web Application
- Responsive design for all screen sizes
- Progressive Web App (PWA) capabilities
- Cross-browser compatibility

### Desktop Application
- Windows (.exe installer)
- macOS (.dmg installer)
- Linux (.AppImage)
- Native desktop experience with Electron

### Mobile (Coming Soon)
- iOS app with Capacitor
- Android app with Capacitor
- Native mobile experience

## 🔐 Security Features

- **Authentication**: Secure user login with Supabase Auth
- **Authorization**: Role-based access control
- **Data Encryption**: End-to-end data protection
- **HIPAA Compliance**: Healthcare data privacy standards
- **Audit Logs**: Complete activity tracking
- **Secure Communication**: Encrypted data transmission

## 🌟 Advanced Features

### AI-Powered Capabilities
- Smart prescription suggestions
- Drug interaction analysis
- Automated appointment scheduling
- Intelligent patient matching

### Integration Capabilities
- WhatsApp messaging for reminders
- Lab system integration
- Razorpay payment processing
- Third-party medical device integration

### Analytics & Reporting
- Patient analytics dashboard
- Appointment statistics
- Prescription analytics
- Revenue tracking and reporting

## 🚀 Deployment

### Web Deployment
- Deploy via Lovable: Click "Share > Publish" in Lovable
- Custom domain support available
- Automatic SSL certificates

### Desktop App Distribution
1. Build desktop installers: `npm run electron:dist`
2. Generated files in `dist-electron/`:
   - Windows: `AIMMED-Setup.exe`
   - macOS: `AIMMED.dmg`
   - Linux: `AIMMED.AppImage`
3. Distribute via GitHub Releases or hosting service

## 📚 Documentation

- [Lovable Documentation](https://docs.lovable.dev/)
- [Supabase Documentation](https://supabase.com/docs)
- [Desktop App Setup Guide](./DESKTOP_APP_README.md)

## 🤝 Contributing

This project is built on Lovable platform. To contribute:

1. Access the [Lovable Project](https://lovable.dev/projects/df3c829a-50cf-4c72-a840-e6536daffa8a)
2. Make changes through Lovable interface
3. Changes are automatically committed to this repository

## 📄 License

This project is developed for healthcare management purposes. Please ensure compliance with local healthcare regulations and data protection laws.

## 🆘 Support

For technical support and questions:
- [Lovable Discord Community](https://discord.com/channels/1119885301872070706/1280461670979993613)
- [Project Documentation](https://docs.lovable.dev/)

---

**AIMMED** - Revolutionizing healthcare management with AI-powered technology.

---

# Desktop app build (Electron + electron-builder)

Prereqs: Node 18+, npm.

Build steps:

```bash
# 1) Build web assets (creates dist/)
npm run build

# 2) (Optional) Sync Capacitor electron platform if you use it
npx cap sync electron || true

# 3) Package desktop installers to dist-electron/
npx electron-builder -c electron-builder.yml
```

Outputs are written to `dist-electron/`:
- Windows: AIMMED Clinic Flow Setup x.y.z.exe
- macOS: AIMMED Clinic Flow-x.y.z.dmg
- Linux: AIMMED Clinic Flow-x.y.z.AppImage

Tip: Host these binaries via GitHub Releases or any static host. For the website Download buttons to work, copy the generated files into `public/downloads/` and (optionally) rename them to stable names (e.g. `AIMMED-Setup.exe`, `AIMMED.dmg`, `AIMMED.AppImage`).

Checksums:

```bash
# macOS/Linux
shasum -a 256 dist-electron/*
# Windows (PowerShell)
Get-FileHash .\dist-electron\* -Algorithm SHA256
```
