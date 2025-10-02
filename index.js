import express from 'express';

const app = express();
const port = 3000;

app.set("view engine", "hbs");
app.set("views", "src/views");

app.use("/assets", express.static("src/assets"));

const title = "Personal Web With Express";
const name = "vardinisme";
// req : dari client ke server
// res : dari server ke client
app.get('/home', (req, res) => {
  
  res.render("index",{ name });
});

app.get("/contact", (req, res) => {
  const phone = "08123456789";
  res.render("contact", { phone });
});

app.listen(port, () => {
  console.log(`Example app listening at http://localhost:${port}`);
});
