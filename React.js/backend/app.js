const express = require("express");
const sql = require("mssql/msnodesqlv8");
const cors = require("cors");

const app = express();

app.use(express.json());
app.use(cors({
  origin: "*"
}));

// ================= CONFIG =================



let pool;

// ================= CONNECT DB =================

sql.connect(config)
  .then((p) => {
    pool = p;
    console.log("SQL Connected");
  })
  .catch(err => {
    console.log("DB Connection Error:", err);
  });


// ================= CREATE =================

app.post("/users", async (req, res) => {
  try {
    const { name, email, phone, age } = req.body;

    await pool.request()
      .input("name", sql.VarChar, name)
      .input("email", sql.VarChar, email)
      .input("phone", sql.VarChar, phone)
      .input("age", sql.Int, age)
      .query(`
        INSERT INTO Users(name, email, phone, age)
        VALUES (@name, @email, @phone, @age)
      `);

    res.send("User Added");

  } catch (err) {
    res.status(500).send(err.message);
  }
});


// ================= READ =================

app.get("/users", async (req, res) => {
  try {
    const result = await pool.request()
      .query("SELECT * FROM Users");

    res.json(result.recordset);

  } catch (err) {
    res.status(500).send(err.message);
  }
});


// ================= UPDATE =================

app.put("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, age } = req.body;

    await pool.request()
      .input("id", sql.Int, id)
      .input("name", sql.VarChar, name)
      .input("email", sql.VarChar, email)
      .input("phone", sql.VarChar, phone)
      .input("age", sql.Int, age)
      .query(`
        UPDATE Users
        SET name=@name,
            email=@email,
            phone=@phone,
            age=@age
        WHERE id=@id
      `);

    res.send("User Updated");

  } catch (err) {
    res.status(500).send(err.message);
  }
});


// ================= DELETE =================

app.delete("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;

    await pool.request()
      .input("id", sql.Int, id)
      .query(`
        DELETE FROM Users
        WHERE id=@id
      `);

    res.send("User Deleted");

  } catch (err) {
    res.status(500).send(err.message);
  }
});


// ================= SERVER =================

app.listen(3000, () => {
  console.log("Server Running on Port 3000");
});