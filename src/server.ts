import express from "express";
import cors from "cors";
import path from "path";
import translateRoute from "./routes/translate";

const app = express();

app.use(cors());
app.use("/audio", express.static(path.join(process.cwd(), "public/audio")));
app.use("/translate-voice", translateRoute);

export default app;