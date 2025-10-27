import express from "express";
import http from "http";
import https from "https";
import axios from "axios";
import { WebSocketServer } from "ws";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

// ✅ Serve frontend folder
app.use(express.static(path.join(__dirname, "frontend")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "frontend", "index.html"));
});

// --- ✅ API placeholders for frontend ---
// Spot data (mock)
app.get("/api/spot", (req, res) => {
  res.json([
    { symbol: "BTCUSDT", price: "68000", volume: "12345", ratio: "0.85", value: "840M", leverage: "10x", position: "LONG" },
    { symbol: "ETHUSDT", price: "3600", volume: "9876", ratio: "0.60", value: "180M", leverage: "8x", position: "SHORT" }
  ]);
});

// Futures data (mock)
app.get("/api/futures", (req, res) => {
  res.json([
    { symbol: "BNBUSDT", price: "580", volume: "6543", ratio: "0.75", value: "120M", leverage: "20x", position: "LONG" },
    { symbol: "SOLUSDT", price: "180", volume: "3210", ratio: "0.45", value: "45M", leverage: "15x", position: "SHORT" }
  ]);
});

// GMX mock data
app.get("/api/gmx", (req, res) => {
  res.json([
    { wallet: "0xABC123", pair: "BTC/USD", size: "1.2M", collateral: "300K", value: "1.5M", leverage: "5x", position: "LONG", pnl: "+12%" },
    { wallet: "0xDEF456", pair: "ETH/USD", size: "800K", collateral: "200K", value: "1.0M", leverage: "4x", position: "SHORT", pnl: "-5%" }
  ]);
});

// --- WebSocket connection ---
wss.on("connection", (ws) => {
  console.log("🔗 WebSocket connected");

  // Send live updates every 5s (mock)
  setInterval(() => {
    const data = {
      spot: [
        { symbol: "BTCUSDT", price: (68000 + Math.random() * 1000).toFixed(2), volume: (12000 + Math.random() * 1000).toFixed(0), ratio: "0.85", value: "850M", leverage: "10x", position: "LONG" },
        { symbol: "ETHUSDT", price: (3600 + Math.random() * 50).toFixed(2), volume: (9500 + Math.random() * 500).toFixed(0), ratio: "0.60", value: "180M", leverage: "8x", position: "SHORT" }
      ],
      futures: [
        { symbol: "BNBUSDT", price: (580 + Math.random() * 5).toFixed(2), volume: (6000 + Math.random() * 300).toFixed(0), ratio: "0.75", value: "120M", leverage: "20x", position: "LONG" },
        { symbol: "SOLUSDT", price: (180 + Math.random() * 3).toFixed(2), volume: (3000 + Math.random() * 200).toFixed(0), ratio: "0.45", value: "45M", leverage: "15x", position: "SHORT" }
      ],
      gmx: [
        { wallet: "0xABC123", pair: "BTC/USD", size: "1.2M", collateral: "300K", value: "1.5M", leverage: "5x", position: "LONG", pnl: "+12%" },
        { wallet: "0xDEF456", pair: "ETH/USD", size: "800K", collateral: "200K", value: "1.0M", leverage: "4x", position: "SHORT", pnl: "-5%" }
      ]
    };

    ws.send(JSON.stringify(data));
  }, 5000);
});

// --- Start server ---
const PORT = 8080;
server.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
