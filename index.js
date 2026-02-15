import express from "express";
import path from "path";
import routes from "./routes.js"

const app = express()
;

app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));
app.use("/",routes)


app.listen(3000, () => console.log("Server is running on port 3000"));