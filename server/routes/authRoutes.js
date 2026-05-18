const express = require("express");
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const router = express.Router();

const usersFilePath = path.join(__dirname, "../data/users.json");



// REGISTER ROUTE

router.post("/register", async (req, res) => {

  try {

    const { name, email, password } = req.body;

    const usersData = fs.readFileSync(usersFilePath);

    const users = JSON.parse(usersData);

    const existingUser = users.find(
      user => user.email === email
    );

    if (existingUser) {
      return res.status(400).json({
        message: "User already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = {
      id: Date.now(),
      name,
      email,
      password: hashedPassword
    };

    users.push(newUser);

    fs.writeFileSync(
      usersFilePath,
      JSON.stringify(users, null, 2)
    );

    res.json({
      message: "User registered successfully"
    });

  } catch (err) {
    res.status(500).json(err);
  }

});



// LOGIN ROUTE

router.post("/login", async (req, res) => {

  try {

    const { email, password } = req.body;

    const usersData = fs.readFileSync(usersFilePath);

    const users = JSON.parse(usersData);

    const user = users.find(
      user => user.email === email
    );

    if (!user) {
      return res.status(400).json({
        message: "User not found"
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid password"
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email
      },
      "mysecretkey",
      {
        expiresIn: "1d"
      }
    );

    res.json({
      message: "Login successful",
      token
    });

  } catch (err) {
    res.status(500).json(err);
  }

});



module.exports = router;