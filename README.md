# Smart Cable Finder
### AI-Based Smart Cable Recommendation & Sales Intelligence Platform

Smart Cable Finder is a web-based platform designed to simplify cable selection and improve customer enquiry management for the cable manufacturing industry.

The platform helps customers identify suitable cables based on their application requirements and provides administrators with a centralized dashboard to manage enquiries and monitor sales-related insights.

## 🚀 Features

### 1. Smart Cable Finder
- Search for suitable cables based on customer requirements.
- Filter recommendations by application and cable category.
- Display the top three relevant cable recommendations.
- Provide reasons for each recommendation.

### 2. Cable Catalogue
- Browse available cable products.
- Explore different cable categories.
- Search and filter cable information.
- Compare cable options.

### 3. Customer Enquiry Management
- Submit enquiries through an interactive form.
- Capture customer and company information.
- Record product requirements, voltage, cross-section, and quantity.
- Store enquiries securely in Supabase.

### 4. Admin Dashboard
- Secure administrator login.
- View and manage customer enquiries.
- Search and filter enquiries.
- Update enquiry statuses:
  - New
  - Contacted
  - Quoted
  - Closed
- View enquiry details.
- Analyze enquiry statistics through charts.
- Export enquiry data as CSV files.

## 🛠️ Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Programming Language | JavaScript |
| Styling | CSS |
| Backend & Database | Supabase |
| Authentication | Supabase Auth |
| Database Security | PostgreSQL Row Level Security |
| Version Control | Git & GitHub |
| Deployment | Vercel |

## 📁 Project Structure

```text
smart-cable-finder/
│
├── public/
│   └── images/
│
├── src/
│   ├── Admin.jsx
│   ├── App.jsx
│   ├── App.css
│   ├── Catalogue.jsx
│   ├── Compare.jsx
│   ├── Enquiry.jsx
│   ├── SmartFinder.jsx
│   ├── products.js
│   ├── supabaseClient.js
│   ├── index.css
│   └── main.jsx
│
├── .env
├── .gitignore
├── index.html
├── package.json
└── vite.config.js
```

## ⚙️ Installation and Setup

### Prerequisites
- Node.js
- npm
- Git

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the project directory

```bash
cd smart-cable-finder
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root directory.

Add your Supabase project credentials:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_publishable_key
```

Do not upload your `.env` file or expose secret/service-role keys.

### 5. Start the development server

```bash
npm run dev
```

Open the local URL displayed in the terminal.

### 6. Build for production

```bash
npm run build
```

## 🗄️ Database and Security

The application uses Supabase PostgreSQL to store customer enquiries.

- Customer enquiries are stored in a centralized database.
- Supabase Authentication manages administrator login.
- Row Level Security (RLS) restricts enquiry access to authorized administrators.
- Public visitors can submit enquiries without accessing existing customer records.

## 🌐 Deployment

The frontend is configured for deployment using Vercel.

Required environment variables must be configured in the Vercel project settings:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

## 🎯 Project Objective

The primary objective is to make cable selection easier for customers while helping the business streamline enquiry handling and gain better visibility into customer requirements.

The platform aims to bridge the gap between technical cable specifications and practical customer requirements.

## 👩‍💻 Developed By

**Preethi Balaji**  
B.E. Computer Science and Engineering  
Chennai Institute of Technology

**Project:** Smart Cable Finder  
**Internship:** Siechem Technologies Pvt. Ltd.

---

*An industry-oriented web application for smarter cable recommendations and enquiry management.*
