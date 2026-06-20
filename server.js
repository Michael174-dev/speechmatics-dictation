import express from "express";
import { WebSocketServer } from "ws";
import WebSocket from "ws";

const app = express();
const server = app.listen(process.env.PORT || 3000, () => {
  console.log("Server running");
});

const wss = new WebSocketServer({ server });

const SPEECHMATICS_KEY = process.env.SPEECHMATICS_API_KEY;

wss.on("connection", (clientWs) => {
  console.log("Client connected");

  const smWs = new WebSocket("wss://eu2.rt.speechmatics.com/v2/en");

  smWs.on("open", () => {
    smWs.send(JSON.stringify({
      message: "StartRecognition",
      audio_format: {
        type: "raw",
        encoding: "pcm_s16le",
        sample_rate: 16000
      },
      transcription_config: {
        language: "en",
        enable_partials: true
      },
      auth_token: SPEECHMATICS_KEY
    }));
  });

  smWs.on("message", (data) => {
    clientWs.send(data.toString());
  });

  clientWs.on("message", (msg) => {
    if (smWs.readyState === WebSocket.OPEN) {
      smWs.send(msg);
    }
  });

  clientWs.on("close", () => smWs.close());
});
