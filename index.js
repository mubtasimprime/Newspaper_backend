const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion } = require("mongodb");
require("dotenv").config();
const app = express();
const port = process.env.PORT || 5000;
//middleware
app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASSWORD}@cluster0.evlryj7.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    const userCollection = client.db("bloodDonation").collection("users");

    app.post("/add-user", async (req, res) => {
      const userData = req.body;

      const find_result = await userCollection.findOne({
        email: userData.email,
      });

      if (find_result) {
        res.send({ msg: "user already exists" });
        return;
      } else {
        const result = await userCollection.insertOne(userData);
        res.send(result);
      }
    });

    app.get("/get-user-role", async (req, res) => {
      const email = req.query.email;
      if (!email) return res.status(400).send({ msg: "Email is required" });
      const user = await userCollection.findOne({ email });
      if (!user) return res.status(404).send({ msg: "User not found" });
      res.send({ msg: "ok", role: user.role, status: "active" });
    });

    app.get("/get-users", async (req, res) => {
      const currentEmail = req.query.email;

      if (!currentEmail)
        return res.status(400).send({ msg: "Email is required" });
      const users = await userCollection.find().toArray();
      res.send(users);
    });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // await client.close();
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("Assignment 12");
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
