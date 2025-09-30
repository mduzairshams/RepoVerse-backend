//Issues can only be handled or created when a user exists and also a repository exists for that user
//requirements understood from above 1)User exists!     2)Repo for the corresponding user exists! (No User means no Issues exist)
const mongoose = require("mongoose");
const Repository = require("../models/repoModel");
const User = require("../models/userModel");
const Issue = require("../models/issueModel");

async function createIssue(req, res) {
  const { title, description } = req.body;
  const { id } = req.params;

  try {
    const issue = new Issue({
      title,
      description,
      repository: id,
    });

    await issue.save();

    res.status(201).json({
      message: "Issue raised!",
    });
  } catch (err) {
    console.error("Error while raising Issue", err.message);
    res.status(500).send("Server error");
  }
}

async function updateIssue(req, res) {
  const { id } = req.params;
  const { title, description, status } = req.body;
  try {
    const issue = await Issue.findById(id);
    if (!issue) {
      res.status(404).json({ error: "Issue does not exist!" });
    }
    issue.title = title;
    issue.description = description;
    issue.status = status;

    await issue.save();

    res.json(issue);
  } catch (err) {
    console.error("Error while updating Issue", err.message);
    res.status(500).send("Server error");
  }
}

async function deleteIssue(req, res) {
  const { id } = req.params;

  try {
    const issue = await Issue.findByIdAndDelete(id);
    if (!issue) {
      res.status(404).json({ error: "Issue does not exist!" });
    }
    res.json({ message: "Issue Deleted!" });
  } catch (err) {
    console.error("Error while deleting Issue", err.message);
    res.status(500).send("Server error");
  }
}

async function getAllIssues(req, res) {
  const { id } = req.params;

  try {
    const issues = await Issue.find({ repository: id });
    if (!issues) {
      res.status(404).json({ error: "Issues Not Found!" });
    }
    res.status(200).json(issues)
  } catch (err) {
    console.error(
      "Error while fetching all Issues of the repository",
      err.message
    );
    res.status(500).send("Server error");
  }
}

async function getIssueById(req, res) {
  const {id}= req.params

  try{
    const issue = await Issue.findById(id)
    if (!issue) {
      res.status(404).json({ error: "Issue does not exist!" });
    }
    res.json(issue)
    
  }catch (err) {
    console.error(
      "Error while fetching Issue of the repository",
      err.message
    );
    res.status(500).send("Server error");
  }
}

module.exports = {
  createIssue,
  updateIssue,
  deleteIssue,
  getAllIssues,
  getIssueById,
};
