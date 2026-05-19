import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- Simulated API Endpoints ---
  
  // Status Endpoint
  app.get("/api/status", (req, res) => {
    res.json({ 
      systemStatus: "online",
      engines: {
        gesture: "active",
        voice: "listening"
      },
      performance: {
        latency: Math.floor(Math.random() * 20) + 40, // 40-60ms
        fps: Math.floor(Math.random() * 5) + 25 // 25-30fps
      }
    });
  });

  // Action History Logs
  const actionLogs = [
    { id: 1, time: new Date(Date.now() - 10000).toISOString(), type: 'gesture', command: 'Open Palm', action: 'Move Cursor', confidence: 0.98 },
    { id: 2, time: new Date(Date.now() - 5000).toISOString(), type: 'voice', command: 'Open VS Code', action: 'Launch App', confidence: 0.95 },
    { id: 3, time: new Date(Date.now() - 2000).toISOString(), type: 'gesture', command: 'Pinch', action: 'Left Click', confidence: 0.89 },
  ];

  app.get("/api/logs", (req, res) => {
    res.json(actionLogs);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production static serving
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
