# 🌍 Earthquake Visualizer link : https://my-app-mu-ebon.vercel.app/

An interactive web application that visualizes **real-time earthquake data** from the [USGS Earthquake API](https://earthquake.usgs.gov/).  
Built with **React** and **Leaflet.js**, it allows users to explore, filter, and analyze earthquake activity across the globe.

---

## ✨ Features
- 📡 **Live Data** – Fetches earthquake data updated daily from USGS.  
- 🎚️ **Filter by Magnitude** – Adjust the minimum magnitude threshold dynamically.  
- 🌆 **City Search** – Search any city and zoom into its location.  
- 🌋 **Top Earthquakes Sidebar** – View the 10 strongest earthquakes in real-time.  
- 🌓 **Dark/Light Mode** – Switch between light and dark map themes.  
- 🔄 **Refresh Option** – Update data instantly with a single click.  
- 🗺️ **Auto-Fit Toggle** – Auto-zoom map to display all earthquakes.  

---

## 🛠️ Tech Stack
- **React** – Frontend framework  
- **React-Leaflet** – React bindings for Leaflet maps  
- **Leaflet.js** – Interactive mapping library  
- **OpenStreetMap Tiles** – Base maps  
- **USGS Earthquake API** – Earthquake data source  

---

## 🚀 Getting Started

Follow these steps to set up and run the project locally.

### 1. Clone the Repository
```bash
git clone https://github.com/pratyyyushhh/Earthquake-visualizer.git
cd Earthquake-visualizer
2. Install Dependencies

Make sure you have Node.js and npm installed. Then run:

npm install

3. Run the Development Server
npm start


This will start the app at http://localhost:3000
.
The app will auto-reload when you make changes to the source code.

📦 Build for Production

To create an optimized production build:

npm run build


This will generate static files in the build/ directory, ready to be deployed.
