# SmartMove - Smart City Traffic Management System

A complete, production-ready Smart City Traffic Management System with real-time vehicle tracking, traffic analytics, route optimization, and city traffic search.

## 🚀 Features

- **Real-time Dashboard** - Live vehicle tracking and congestion monitoring
- **Live Traffic Map** - Interactive map with heatmap visualization and speed-based markers
- **City Traffic Search** - Search any city for real-time traffic data (TomTom API integration)
- **Historical Analytics** - Charts and trends for traffic patterns
- **Route Optimization** - Traffic-aware route planning
- **Dark Mode** - Full theme support
- **Toast Notifications** - User feedback for all actions
- **Error Boundaries** - Graceful error handling

## 📋 Prerequisites

- Node.js (v14 or higher)
- Python (v3.8 or higher)
- npm or yarn

## 🛠️ Installation

### 1. Clone the repository
```bash
git clone https://github.com/26rao/smartMove.git
cd smartMove
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:
```
TOMTOM_KEY=your_tomtom_api_key_here
CITY_POLL_MS=15000
PORT=5000
```

### 3. Frontend Setup
```bash
cd frontend
npm install
```

### 4. ML Model Service Setup
```bash
cd model-service
pip install -r requirements.txt
```

### 5. Simulator Setup
```bash
cd simulator
pip install -r requirements.txt
```

## 🚀 Running the Application

Start all services in separate terminals:

### Terminal 1 - Backend
```bash
cd backend
npm start
```

### Terminal 2 - Frontend
```bash
cd frontend
npm run dev
```

### Terminal 3 - ML Model Service
```bash
cd model-service
python main.py
```

### Terminal 4 - Vehicle Simulator
```bash
cd simulator
python generate_stream.py
```

## 🌐 Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **ML Model Service**: http://localhost:8000

## 📱 Pages

1. **Dashboard** (`/`) - Overview with stats, map, and charts
2. **Live Map** (`/map`) - Full-screen traffic visualization with city search
3. **Analytics** (`/analytics`) - Historical data and insights
4. **Routes** (`/routes`) - Route optimization tool
5. **Settings** (`/settings`) - User preferences and configuration

## 🔑 TomTom API Setup

For live city traffic data, you'll need a TomTom API key:

1. Sign up at [TomTom Developer Portal](https://developer.tomtom.com/)
2. Create a new app
3. Copy your API key
4. Add it to `backend/.env` as `TOMTOM_KEY`

See [TOMTOM_SETUP.md](TOMTOM_SETUP.md) for detailed instructions.

**Note**: The system works without an API key using fallback cities and mock data.

## 🏗️ Architecture

```
smartmove/
├── backend/          # Node.js + Express + Socket.IO
├── frontend/         # React + Vite
├── model-service/    # Python + FastAPI (ML predictions)
└── simulator/        # Python (Vehicle data generator)
```

## 🛠️ Tech Stack

### Frontend
- React 19
- Vite 7
- React Router DOM
- Socket.IO Client
- Leaflet (Maps)
- Chart.js
- Framer Motion
- React Toastify

### Backend
- Node.js
- Express
- Socket.IO
- Axios
- Slugify

### ML Service
- Python
- FastAPI
- NumPy

## 📊 Features in Detail

### Real-time Vehicle Tracking
- Live vehicle positions on map
- Speed-based color coding (Red: Slow, Orange: Medium, Green: Fast)
- Automatic updates via WebSocket

### City Traffic Search
- Search any city worldwide
- Real-time traffic flow data
- 15-second polling for updates
- Fallback support for major Indian cities

### Analytics
- Congestion trend charts
- Vehicle count over time
- Speed distribution analysis
- Summary statistics

### Route Optimization
- Multiple route alternatives
- Traffic-aware routing
- Distance and duration estimates
- Congestion level indicators

## 🎨 UI/UX Features

- Glass morphism design
- Smooth animations
- Responsive layout
- Dark mode support
- Toast notifications
- Error boundaries
- Loading states

## 📝 Documentation

- [TomTom Setup Guide](TOMTOM_SETUP.md)
- [Implementation Plan](implementation_plan.md)
- [Walkthrough](walkthrough.md)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 👤 Author

**Neha Rao**
- GitHub: [@26rao](https://github.com/26rao)

## 🙏 Acknowledgments

- TomTom for Traffic API
- OpenStreetMap for map tiles
- All open-source libraries used in this project
