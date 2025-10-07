import express from "express";
import multer from "multer";
import pool from "./config/db-pool.js";

const app = express();
const port = 3000;

// cek koneksi database
app.get("/db", async (req, res) => {
  try {
    const client = await pool.connect();
    client.release();
    res.send(`Connected to PostgreSQL!`);
  } catch (err) {
    console.error("Error connecting to PostgreSQL:", err);
    res.status(500).send("Error connecting to database");
  }
});

// tampil database
app.get("/projects", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM projects ORDER BY id DESC");
    res.render("projects", { projects: result.rows });
  } catch (err) {
    res.status(500).send("Database error: " + err.message);
  }
});

import fs from "fs";
const uploadDir = "src/assets/uploads";
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + "-" + file.originalname.replace(/\s+/g, "_"));
  },
});
const upload = multer({ storage });

app.set("view engine", "hbs");
app.set("views", "src/views");

app.use("/assets", express.static("src/assets"));
app.use(express.urlencoded({ extended: false }));



// req : dari client ke server
// res : dari server ke client
app.get("/", home);
app.get("/contact", contact);
app.get("/project", project);
app.post("/project", upload.single("image"), handleProject);
app.get("/project/:id", projectDetail);
app.post("/project/:id/delete", deleteProject);

function deleteProject(req, res) {
  const { id } = req.params;
  const idx = projects.findIndex((project) => project.id == id);
  if (idx !== -1) {
    projects.splice(idx, 1);
  }
  res.redirect("/project");
}

app.listen(port, () => {
  console.log(`Example app listening at http://localhost:${port}`);
});

function home(req, res) {
  res.render("index");
}

function contact(req, res) {
  res.render("contact");
}

function project(req, res) {
  res.render("project", { projects });
}

let projects = [];

function handleProject(req, res) {
  let {
    title,
    startDate,
    endDate,
    description,
    nodejs,
    reactjs,
    nextjs,
    typescript,
  } = req.body;

  if (!title || !startDate || !endDate || !description) {
    return res.status(400).send("All fields are required.");
  }

  const techStack = {
    nodejs: !!nodejs,
    reactjs: !!reactjs,
    nextjs: !!nextjs,
    typescript: !!typescript,
  };

  let projectImage =
    "https://image.web.id/images/Implementasi_Error_Handler_di_Express.js_dan_Mongoose.png";
  if (req.file) {
    projectImage = "/assets/uploads/" + req.file.filename;
  }

  let project = {
    id: Date.now(),
    title: title.trim(),
    startDate,
    endDate,
    description: description.trim(),
    ...techStack,
    image: projectImage,
  };
  projects.push(project);
  res.redirect("/project");
}

function projectDetail(req, res) {
  let { id } = req.params;
  let project = projects.find((project) => project.id == id);
  if (!project) {
    return res.status(404).send("Project not found");
  }
  res.render("detail", { project });
}
