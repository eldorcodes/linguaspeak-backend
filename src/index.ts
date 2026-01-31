import dotenv from "dotenv";
dotenv.config();
import app from "./server";

app.listen(3000, "0.0.0.0", () => {
  console.log("🚀 LinguaSpeak API running on http://0.0.0.0:3000");
});