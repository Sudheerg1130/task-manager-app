const express = require("express");
const fs = require("fs");
const path = require("path");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

const tasksFilePath = path.join(__dirname, "../data/tasks.json");



// CREATE TASK

router.post("/", authMiddleware, (req, res) => {

  try {

    const { title, description, dueDate } = req.body;

    const tasksData = fs.readFileSync(tasksFilePath);

    const tasks = JSON.parse(tasksData);

    const newTask = {
      id: Date.now(),
      title,
      description,
      dueDate,
      status: "Pending",
      userId: req.user.id
    };

    tasks.push(newTask);

    fs.writeFileSync(
      tasksFilePath,
      JSON.stringify(tasks, null, 2)
    );

    res.json({
      message: "Task created",
      task: newTask
    });

  } catch (err) {

    res.status(500).json(err);

  }

});



// GET ALL TASKS

router.get("/", authMiddleware, (req, res) => {

  try {

    const tasksData = fs.readFileSync(tasksFilePath);

    const tasks = JSON.parse(tasksData);

    const userTasks = tasks.filter(
      task => task.userId === req.user.id
    );

    res.json(userTasks);

  } catch (err) {

    res.status(500).json(err);

  }

});



// UPDATE TASK

router.put("/:id", authMiddleware, (req, res) => {

  try {

    const tasksData = fs.readFileSync(tasksFilePath);

    const tasks = JSON.parse(tasksData);

    const taskIndex = tasks.findIndex(
      task =>
        task.id == req.params.id &&
        task.userId == req.user.id
    );

    if (taskIndex === -1) {

      return res.status(404).json({
        message: "Task not found"
      });

    }

    tasks[taskIndex] = {
      ...tasks[taskIndex],
      ...req.body
    };

    fs.writeFileSync(
      tasksFilePath,
      JSON.stringify(tasks, null, 2)
    );

    res.json({
      message: "Task updated",
      task: tasks[taskIndex]
    });

  } catch (err) {

    res.status(500).json(err);

  }

});



// DELETE TASK

router.delete("/:id", authMiddleware, (req, res) => {

  try {

    const tasksData = fs.readFileSync(tasksFilePath);

    let tasks = JSON.parse(tasksData);

    const filteredTasks = tasks.filter(
      task =>
        !(
          task.id == req.params.id &&
          task.userId == req.user.id
        )
    );

    fs.writeFileSync(
      tasksFilePath,
      JSON.stringify(filteredTasks, null, 2)
    );

    res.json({
      message: "Task deleted"
    });

  } catch (err) {

    res.status(500).json(err);

  }

});



module.exports = router;