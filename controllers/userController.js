const JWT = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { MongoClient } = require("mongodb");
const dotenv = require("dotenv");
let ObjectId = require("mongodb").ObjectId;

dotenv.config();
const uri = process.env.MONGO_URI;

//Conection Estabilishment
let client;
async function connectClient() {
  if (!client) {
    client = new MongoClient(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    await client.connect();
  }
}


//Signup
async function signup(req, res) {
  const { username, password, email } = req.body;
  try {
    await connectClient();
    const db = client.db("repoverse");
    const usersCollection = db.collection("users");

    const user = await usersCollection.findOne({ username });
    if (user) {
      return res.status(400).json({ message: "User already exists!" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = {
      username,
      hashedPassword,
      email,
      repositories: [],
      followedUsers: [],
      starRepos: [],
    };

    const result = await usersCollection.insertOne(newUser);

    const token = JWT.sign(
      { id: result.insertedId },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "1h" }
    );
    res.json({ token, userId: result.insertedId });
  } catch (err) {
    console.error("Couldn't signup we got hit with an error!", err.message);
    res.status(500).send("Server error");
  }
}


//Login
async function login(req, res) {
  const { email, password } = req.body;
  try {
    await connectClient();
    const db = client.db("repoverse");
    const usersCollection = db.collection("users");

    const user = await usersCollection.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials!" });
    }

    const isMatch = await bcrypt.compare(password, user.hashedPassword);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials!" });
    }

    const token = JWT.sign({ id: user._id }, process.env.JWT_SECRET_KEY, {
      expiresIn: "1h",
    });
    res.json({ token, userId: user._id });
  } catch (err) {
    console.error("Error while logging In", err.message);
    res.status(500).send("Server error");
  }
}


//Get ALL USERS
async function getAllUsers(req, res) {
  try {
    await connectClient();
    const db = client.db("repoverse");
    const usersCollection = db.collection("users");

    const user = await usersCollection.find({}).toArray();
    res.json(user);
  } catch (err) {
    console.error("Error while getting All Users from Database", err.message);
    res.status(500).send("Server error");
  }
}


//Get USER
async function getUserProfile(req, res) {
  const currentID = req.params.id;
  try {
    await connectClient();
    const db = client.db("repoverse");
    const usersCollection = db.collection("users");

    const user = await usersCollection.findOne({
      _id: new ObjectId(currentID),
    });
    if (!user) {
      return res.status(404).json({ message: "User Not Found!" });
    }
    res.send({user,  message: "Profile fetched!" });
  } catch (err) {
    console.error("Error while getting User Profile", err.message);
    res.status(500).send("Server error");
  }
}


//Update
async function updateUserProfile(req, res) {
  const currentID = req.params.id;
  const { email, password } = req.body;

  try {
    await connectClient();
    const db = client.db("repoverse");
    const usersCollection = db.collection("users");

    let updateFields = { email };
    if (password) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      updateFields.hashedPassword = hashedPassword;
    }

    const result = await usersCollection.findOneAndUpdate(
      { _id: new ObjectId(currentID) },
      { $set: updateFields },
      { returnDocument: "after" }
    );

    if (!result) {
      return res.status(404).json({ message: "Couldn't Update User Details!" });
    }

    res.send(result);
  } catch (err) {
    console.error("Error while updating user profile", err.message);
    res.status(500).send("Server error");
  }
}


//Delete
async function deleteUserProfile(req, res) {
  const currentID = req.params.id;

  try {
    await connectClient();
    const db = client.db("repoverse");
    const usersCollection = db.collection("users");

    const result = await usersCollection.deleteOne({_id: new ObjectId(currentID)})

    if (result.deletedCount==0) {
      return res.status(404).json({ message: "Couldn't Update User Details!" });
    }

    res.json({message:"User profile has been deleted"})

  } catch (err) {
    console.error("Error while deleting user profile", err.message);
    res.status(500).send("Server error");
  }
}

module.exports = {
  getAllUsers,
  signup,
  login,
  getUserProfile,
  updateUserProfile,
  deleteUserProfile,
};
