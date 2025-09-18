# 1️⃣ Install project dependencies
npm install

# 2️⃣ Build the project for production (Vite -> dist/)
npm run build

# 3️⃣ Create a _redirects file for Netlify SPA routing
mkdir -p public
echo "/* /index.html 200" > public/_redirects

# 4️⃣ Initialize git repository
git init
git branch -M main

# 5️⃣ Add GitHub remote (remove if already exists)
git remote remove origin 2>/dev/null || true
git remote add origin https://github.com/Darshanjain25933/Alert-System-Dashboard.git

# 6️⃣ Create README.md with full details
cat > README.md << 'EOF'
# Alert System Dashboard

A robust internal notification & alerting platform for organizations.  
Admins can configure alerts, target audiences, and analyze engagement; users receive, read, snooze, and manage alerts via a polished dashboard. Built with React, TypeScript, TailwindCSS, and deployed on Netlify.

---

## 🌐 Live Demo
[Live Demo on Netlify](https://alertingplatform.netlify.app/)

---

## 🛠️ Features

### Admin View
- CRUD with statuses (Draft, Active, Archived)  
- Scheduling (start & expiry)  
- Severity levels: Info, Warning, Critical  
- Target visibility: Org-wide / Team / User  
- Audience preview before publishing  
- Require acknowledgement for critical alerts  
- Bulk import/export (JSON → CSV/PDF)  
- Analytics: engagement heatmap, snooze patterns, team performance, per-user logs  

### User View
- Personalized dashboard (active + history)  
- Manage alerts: read, snooze, pin, acknowledge  
- Flexible snooze durations (1h, 4h, until tomorrow)  
- Search & filter by severity / keywords  
- Demo user switching  

### General
- Dark / Light mode  
- Responsive design (desktop → mobile)  
- Built with React + TypeScript + TailwindCSS + Vite  

---

## ⚙️ Tech Stack
- **Frontend:** React, TypeScript, TailwindCSS  
- **Routing:** React Router  
- **Build Tool:** Vite  
- **Deployment:** Netlify  

---

## 🚀 Development Setup

```bash
git clone https://github.com/Darshanjain25933/Alert-System-Dashboard.git
cd Alert-System-Dashboard
npm install
npm run dev

📦 Production Build
npm run build
npm run preview

🔧 Netlify Configuration
Build Command: npm run build
Publish Directory: dist
Add _redirects file in public/ with:
/* /index.html 200

📂 Future Enhancements
More flexible snooze options
Critical alert acknowledgement workflow
Role-based admin permissions
Multi-language support
Integrations: Slack, Teams, Email, SMS


