# 🏠 Deep Learning Based Floorplan Generation

## 📖 Overview

Deep Learning Based Floorplan Generation is an AI-powered web application that automatically generates realistic 2D architectural floor plans using an enhanced Generative Adversarial Network (GAN) inspired by HouseGAN++. The system learns architectural design patterns from large-scale floorplan datasets and generates functional floor plans through an interactive web interface.

---

# 🏗️ System Architecture

<p align="center">
  <img src="images/System_Architecture.png" alt="System Architecture" width="900"/>
</p>

---

# 📸 Project Screenshots

| Login Page | Dashboard |
|------------|-----------|
| ![Login Page](images/Login.png) | ![Dashboard](images/Dashboard.png) |

| Generated Floorplan 1 | Generated Floorplan 2 |
|-----------------------|-----------------------|
| ![Generated Floorplan 1](images/Generated_Floorplan(1).png) | ![Generated Floorplan 2](images/Generated_Floorplan(2).png) |

---

## ✨ Features

- Automatic 2D Floorplan Generation
- AI-Based GAN Model
- User Login & Registration
- Interactive User Dashboard
- Admin Dashboard
- FastAPI Backend
- React Frontend
- SQLite Database
- Responsive User Interface
- Floorplan Generation & Visualization

---

## 🛠️ Tech Stack

### Frontend
- React.js
- Vite
- CSS

### Backend
- FastAPI
- Python

### Database
- SQLite

### Deep Learning
- TensorFlow
- GAN (HouseGAN++ Inspired)

### Tools
- VS Code
- Git
- GitHub

---

## 📂 Project Structure

```text
FloorPlanning_26
│
├── backend
│   ├── app.py
│   ├── crud.py
│   ├── db.py
│   ├── ml_model.py
│   ├── models.py
│   ├── schemas.py
│   └── requirements.txt
│
├── frontend
│   ├── public
│   ├── src
│   ├── package.json
│   ├── vite.config.js
│   └── index.html
│
├── .gitignore
└── README.md
```

---

## 🎯 Objectives

- Generate realistic 2D architectural floor plans using Deep Learning.
- Reduce manual effort in architectural design.
- Provide an easy-to-use web interface.
- Assist architects and designers during conceptual planning.
- Improve productivity through AI-assisted layout generation.

---

## ⚙️ Installation

### Clone the Repository

```bash
git clone https://github.com/PrasadBBRao/Deep-learning-based-floorplan-generation.git
```

### Backend Setup

```bash
cd backend
pip install -r requirements.txt
uvicorn app:app --reload
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

---

## 🚀 Workflow

1. User Login/Register
2. Enter Floorplan Requirements
3. Backend Processes Request
4. GAN Model Generates Floorplan
5. Generated Floorplan is Displayed
6. User Can Regenerate if Required

---

## 📌 Applications

- Architecture
- Interior Design
- Civil Engineering
- Construction Planning
- Real Estate

---

## 🔮 Future Scope

- 3D Floorplan Generation
- BIM Integration
- Voice-Based Input
- Furniture Placement
- AR/VR Support
- Cloud Deployment

---


## 📜 License

This project is developed for academic and educational purposes as part of the Bachelor of Engineering (Information Science & Engineering) Final Year Project.
