import express from "express";

const app = express();
const PORT = {{port}};

app.get("/", (req, res) => {
  res.json({ name: "{{project_name}}" });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
