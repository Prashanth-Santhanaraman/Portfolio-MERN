const mongoose = require("mongoose");

const blogSchema = mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  slug: {
    type: String,
    trim: true,
  },
  shortdescription: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  imglink: {
    type: String,
  },
  blogDate: {
    type: Date,
    default: Date.now,
  },
  status: {
    type: String,
    enum: ["draft", "production"],
    default: "production",
  },
  publishedAt: {
    type: Date,
    default: null,
  },
});

const projectSchema = mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  slug: {
    type: String,
    trim: true,
  },
  shortdescription: {
    type: String,
  },
  description: {
    type: String,
    required: true,
  },
  websitelink: {
    type: String,
    required: true,
  },
  imglink: {
    type: String,
  },
  status: {
    type: String,
    enum: ["draft", "production"],
    default: "production",
  },
  imageData: {
    type: Buffer,
    select: false,
  },
  imageContentType: {
    type: String,
    select: false,
  },
});

const userSchema = mongoose.Schema({
  username: {
    type: String,
    trim: true,
  },
  blogs: [blogSchema],
  projects: [projectSchema],
  top3projects: [projectSchema],
  selectedTop3ProjectIds: [
    {
      type: mongoose.Schema.Types.ObjectId,
    },
  ],
  password: {
    type: String,
  },
});

module.exports = mongoose.model("personal", userSchema);
