<div align="center">

# 🌤️ Weather Dashboard

### A beautiful, real-time weather application built with React + TypeScript

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

[Live Demo](#) · [Report Bug](https://github.com/Sachin1817/Weather-Dashboard/issues) · [Request Feature](https://github.com/Sachin1817/Weather-Dashboard/issues)

</div>

---

## ✨ Features

- 🔍 **City Search** — Instantly search any city worldwide
- 🌡️ **Current Conditions** — Temperature, humidity, wind speed, UV index & more
- 📅 **5-Day Forecast** — Hourly and daily weather breakdown with charts
- 📊 **Interactive Charts** — Beautiful Recharts-powered visualizations
- 🌙 **Dark / Light Mode** — Smooth theme transitions via Context API
- 💨 **Animated UI** — Fluid micro-animations powered by Framer Motion
- 📱 **Fully Responsive** — Optimized for mobile, tablet & desktop
- ⚡ **Blazing Fast** — Vite + React Query for smart data caching & fetching

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | React 19 + TypeScript |
| **Build Tool** | Vite 8 |
| **Styling** | Tailwind CSS 4 |
| **Animations** | Framer Motion |
| **Data Fetching** | TanStack React Query + Axios |
| **Charts** | Recharts |
| **Icons** | React Icons |
| **Routing** | React Router DOM v7 |
| **Weather API** | OpenWeatherMap API |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18
- A free [OpenWeatherMap API key](https://openweathermap.org/api)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/Sachin1817/Weather-Dashboard.git
cd Weather-Dashboard

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Open .env and paste your OpenWeatherMap API key

# 4. Start the development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser. 🎉

---

## 🔑 Environment Variables

Create a `.env` file in the project root (use `.env.example` as a template):

```env
VITE_OPENWEATHER_API_KEY=your_openweathermap_api_key_here
```

> **Get your free key at:** [openweathermap.org/api](https://openweathermap.org/api)  
> The free tier allows 1,000 API calls/day — more than enough for development.

---

## 📂 Project Structure

```
weather-dashboard/
├── public/                 # Static assets
├── src/
│   ├── assets/             # Images & icons
│   ├── components/         # Reusable UI components
│   ├── context/            # React Context (theme, etc.)
│   ├── hooks/              # Custom React hooks
│   ├── layouts/            # Page layout wrappers
│   ├── services/           # API service functions
│   ├── types/              # TypeScript type definitions
│   ├── utils/              # Helper utilities
│   ├── App.tsx             # Root component & routing
│   └── main.tsx            # Application entry point
├── .env.example            # Environment variable template
├── vite.config.ts          # Vite configuration
└── package.json
```

---

## 📜 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server (hot reload) |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint checks |

---

## 🤝 Contributing

Contributions are always welcome!

1. **Fork** the repository
2. Create your feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'feat: add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a **Pull Request**

---

## 📄 License

Distributed under the **MIT License**. See [`LICENSE`](LICENSE) for more information.

---

## 👤 Author

**Sachin D**  
[![GitHub](https://img.shields.io/badge/GitHub-Sachin1817-181717?style=flat&logo=github)](https://github.com/Sachin1817)

---

<div align="center">
  <sub>Built with ❤️ as part of the <strong>30 Days 30 Projects</strong> challenge</sub>
</div>
