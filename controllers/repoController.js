const mongoose = require("mongoose");
const Repository = require("../models/repoModel");
const User = require("../models/userModel");
const Issue = require("../models/issueModel");

// CREATE
async function createRepository(req, res) {
  const { owner, name, issues, content, description, visibility } = req.body;

  try {
    if (!name) {
      return res.status(404).json({ error: "Name is required" });
    }

    if (!mongoose.Types.ObjectId.isValid(owner)) {
      return res.status(404).json({ error: "Owner is required" });
    }

    const newRepository = new Repository({
      name,
      description,
      content,
      visibility,
      owner,
      issues,
    });

    const result = await newRepository.save();

    res.status(201).json({
      message: "Repository created!",
      repositoryID: result._id,
    });
  } catch (err) {
    console.error("Error while creating the Repository", err.message);
    res.status(500).send("Server error");
  }
}

// GET ALL REPOS
async function getAllRepositories(req, res) {
  try {
    const repositories = await Repository.find({})
      .populate("owner")
      .populate("issues");

    res.json(repositories);
  } catch (err) {
    console.error("Error while getting repositories", err.message);
    res.status(500).send("Server error");
  }
}

// GET REPO BY ID
async function fetchRepositoryById(req, res) {
  const { id } = req.params;

  try {
    const repository = await Repository.findById(id)
      .populate("owner")
      .populate("issues");

    if (!repository) {
      return res.status(404).json({ message: "No such repository exists" });
    }

    res.json(repository);
  } catch (err) {
    console.error("Error fetching repository", err.message);
    res.status(500).send("Server error");
  }
}

// GET REPO BY NAME
async function fetchRepositoryByName(req, res) {
  const { name } = req.params;

  try {
    const repository = await Repository.find({ name })
      .populate("owner")
      .populate("issues");

    res.json(repository);
  } catch (err) {
    console.error("Error fetching repository by name", err.message);
    res.status(500).send("Server error");
  }
}

// GET REPOS FOR USER
async function fetchRepositoryForCurrentUser(req, res) {
  const userId = req.params.userID;

  try {
    const repositories = await Repository.find({ owner: userId });

    if (!repositories || repositories.length === 0) {
      return res.status(404).json({ error: "User Repositories not found" });
    }

    res.json({ message: "Repositories Found!", repositories });
  } catch (err) {
    console.error("Error fetching user repositories", err.message);
    res.status(500).send("Server error");
  }
}

// UPDATE REPO
async function updateRepositoryById(req, res) {
  const { id } = req.params;
  const { content, description, readme } = req.body;

  try {
    const repository = await Repository.findById(id);
    if (!repository) {
      return res.status(404).json({ error: "Repository not found" });
    }

    if (content !== undefined) {
      repository.content.push(content);
    }
    if (description !== undefined) {
      repository.description = description;
    }
    if (readme !== undefined) {
      repository.readme = readme;
    }

    const updatedRepository = await repository.save();

    res.json({
      message: "Updated repository successfully!",
      repository: updatedRepository,
    });
  } catch (err) {
    console.error("Error updating repository", err.message);
    res.status(500).send("Server error");
  }
}

// TOGGLE VISIBILITY
async function toggleVisibilityById(req, res) {
  const { id } = req.params;

  try {
    const repository = await Repository.findById(id);
    if (!repository) {
      return res.status(404).json({ error: "Repository not found" });
    }

    repository.visibility = !repository.visibility;
    const updatedRepository = await repository.save();

    res.json({
      message: "Repository visibility toggled successfully!",
      repository: updatedRepository,
    });
  } catch (err) {
    console.error("Error toggling visibility", err.message);
    res.status(500).send("Server error");
  }
}

// DELETE REPO
async function deleteRepository(req, res) {
  const { id } = req.params;

  try {
    const repository = await Repository.findByIdAndDelete(id);
    if (!repository) {
      return res.status(404).json({ error: "Repository not found" });
    }

    res.json({ message: "Repository deleted successfully!" });
  } catch (err) {
    console.error("Error deleting repository", err.message);
    res.status(500).send("Server error");
  }
}

module.exports = {
  createRepository,
  getAllRepositories,
  fetchRepositoryById,
  fetchRepositoryByName,
  fetchRepositoryForCurrentUser,
  updateRepositoryById,
  deleteRepository,
  toggleVisibilityById,
};
