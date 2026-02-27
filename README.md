# StockIntel AI 🚀

StockIntel AI is a premium, AI-powered stock research and intelligence platform. It provides real-time market data, AI-driven stock discovery, and virtual portfolio tracking with a modern, spacious, and responsive UI.

![Dashboard Preview](https://via.placeholder.com/1200x600?text=StockIntel+AI+Dashboard+Preview)

## ✨ Features

-   **Market Dashboard**: Real-time US market indices, trending stocks, and sector performance.
-   **AI Stock Discovery**: Find hidden gems using Anthropic's Claude 3.5 Sonnet based on custom filters (Sector, Risk, Style).
-   **Deep Analysis**: Comprehensive stock profiles with AI-generated strengths, weaknesses, sentiment analysis, and investment recommendations.
-   **Virtual Portfolio**: Log virtual trades to test your strategies and track all-time returns without real risk.
-   **Smart Watchlist**: Track your favorite tickers with live price updates.
-   **Secure Authentication**: Integrated with Firebase Authentication for secure user management.
-   **Premium UI**: Sleek dark-mode design with glassmorphism, smooth animations, and optimized spacing.

## 🛠️ Tech Stack

-   **Frontend**: React (Vite), Tailwind CSS, Lucide React (Icons), Recharts.
-   **Backend**: Node.js, Express.
-   **AI Engine**: Anthropic Claude 3.5 Sonnet API.
-   **Data Provider**: Yahoo Finance API.
-   **Authentication**: Firebase.

## 🚀 Getting Started

### Prerequisites

-   Node.js (v18+)
-   Anthropic API Key
-   Firebase Project Credentials

### Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/udayasri12345/AI-stockintel.git
    cd AI-stockintel
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Setup Environment Variables:**
    Create a `.env` file in the root directory and add your keys:
    ```env
    # Backend
    ANTHROPIC_API_KEY=sk-ant-xxx

    # Frontend (Vite)
    VITE_FIREBASE_API_KEY=xxx
    VITE_FIREBASE_AUTH_DOMAIN=xxx
    VITE_FIREBASE_PROJECT_ID=xxx
    VITE_FIREBASE_STORAGE_BUCKET=xxx
    VITE_FIREBASE_MESSAGING_SENDER_ID=xxx
    VITE_FIREBASE_APP_ID=xxx
    ```

4.  **Run the application:**
    Open two terminals and run:

    **Terminal 1 (Backend Server):**
    ```bash
    npm run server
    ```

    **Terminal 2 (Frontend Dev):**
    ```bash
    npm run dev
    ```

5.  **Access the app:**
    Open [http://localhost:5173](http://localhost:5173) in your browser.

## 🛡️ License

Distributed under the MIT License. See `LICENSE` for more information.
