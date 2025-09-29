const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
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
    const userCollection = client.db("news_portal").collection("users");
    const articleCollection = client.db("news_portal").collection("articles");
    const publisherCollection = client
      .db("news_portal")
      .collection("publisher");

    // Register Add User
    app.post("/add-user", async (req, res) => {
      const newUser = req.body;
      const result = await userCollection.insertOne(newUser);
      res.send(result);
    });

    app.get("/all-users", async (req, res) => {
      const result = await userCollection.find().toArray();
      res.send(result);
    });

    // Checking the email exist or not
    app.get("/users/:email", async (req, res) => {
      const user = await userCollection.findOne({ email: req.params.email });
      res.send(user); // null if not found
    });

    app.patch("/users/role/:id", async (req, res) => {
      const id = req.params.id;
      const { role } = req.body;
      const result = await userCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: { role } }
      );
      res.send(result);
    });

    // user-Role check
    app.get("/user-role", async (req, res) => {
      const email = req.query.email;
      if (!email) return res.status(400).json({ message: "Email is required" });

      const user = await userCollection.findOne({ email });

      if (!user) return res.status(404).json({ message: "User not found" });
      res.send({ role: user.role });
    });

    // Add article API
    app.post("/articles", async (req, res) => {
      const newArticle = req.body;
      const result = await articleCollection.insertOne(newArticle);
      res.send(result);
    });

    // All articles
    app.get("/articles", async (req, res) => {
      const result = await articleCollection
        .find()
        .sort({ createdAt: -1 })
        .toArray();
      res.send(result);
    });

    // Single articles
    app.get("/articles/:id", async (req, res) => {
      const id = req.params.id;
      const result = await articleCollection.findOne({
        _id: new ObjectId(id),
      });
      res.send(result);
    });

    // Approve
    app.patch("/articles/:id/approve", async (req, res) => {
      const { id } = req.params;
      const result = await articleCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: { status: "approved", declineReason: "", isPremium: false } }
      );
      res.send(result);
    });

    // Decline Reason
    app.patch("/articles/:id/decline", async (req, res) => {
      const { id } = req.params;
      const { reason } = req.body;
      const result = await articleCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: { status: "declined", declineReason: reason } }
      );
      res.send(result);
    });

    // Make premium
    app.patch("/articles/:id/premium", async (req, res) => {
      const { id } = req.params;
      const result = await articleCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: { isPremium: true } }
      );
      res.send(result);
    });

    // Delete Article
    app.delete("/articles/:id", async (req, res) => {
      const { id } = req.params;
      const result = await articleCollection.deleteOne({
        _id: new ObjectId(id),
      });
      res.send(result);
    });

    // Approved articles or public articles
    app.get("/public-articles", async (req, res) => {
      const result = await articleCollection
        .find({ status: "approved" })
        .sort({ createdAt: -1 })
        .toArray();
      res.send(result);
    });

    // Premium Articles

    // Admin Publisher
    app.post("/publishers", async (req, res) => {
      const publisher = req.body;
      const result = await publisherCollection.insertOne(publisher);
      res.send(result);
    });

    // Get publisher
    app.get("/publishers", async (req, res) => {
      const result = await publisherCollection.find().toArray();
      res.send(result);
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
