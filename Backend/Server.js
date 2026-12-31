const express = require("express");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const app = express();
const userModel = require("./models/userDetail");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const sanitizeHtml = require("sanitize-html");
const multer = require("multer");
require("dotenv").config();
const cors = require("cors");
const port = process.env.PORT || 3000;
const uploadProjectImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.mimetype)) {
      const error = new Error("Upload a JPEG, PNG, WebP, or GIF image.");
      error.statusCode = 400;
      return callback(error);
    }
    return callback(null, true);
  },
});

const sanitizeOptions = {
  allowedTags: [ 
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'div', 'span', 'mark', 'font',
    'strong', 'b', 'em', 'i', 'u', 'ol', 'ul', 'li',
    'blockquote', 'pre', 'code', 'a', 'br',
    'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'img', 's', 'del', 'sup', 'sub', 'hr'
  ],
  allowedSchemesByTag: {
    img: ['http', 'https', 'data'],
  },
  allowedAttributes: {
    'a': [ 'href', 'target', 'rel' ],
    'img': [ 'src', 'alt', 'width', 'height' ],
    'font': [ 'color', 'face', 'size' ],
    'table': [ 'width', 'border', 'cellpadding', 'cellspacing' ],
    'td': [ 'colspan', 'rowspan' ],
    'th': [ 'colspan', 'rowspan' ],
    '*': [ 'class', 'style' ]
  },
  allowedStyles: {
    '*': {
      'color': [
        /^#[0-9a-f]{3,8}$/i,
        /^rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+(?:\s*,\s*[\d.]+)?\s*\)$/i,
        /^hsla?\(\s*\d+\s*,\s*[\d.]+%\s*,\s*[\d.]+%(?:\s*,\s*[\d.]+)?\s*\)$/i,
        /^[a-z]+$/i,
      ],
      'background-color': [
        /^#[0-9a-f]{3,8}$/i,
        /^rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+(?:\s*,\s*[\d.]+)?\s*\)$/i,
        /^hsla?\(\s*\d+\s*,\s*[\d.]+%\s*,\s*[\d.]+%(?:\s*,\s*[\d.]+)?\s*\)$/i,
        /^[a-z]+$/i,
      ],
      'background': [
        /^#[0-9a-f]{3,8}$/i,
        /^rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+(?:\s*,\s*[\d.]+)?\s*\)$/i,
        /^hsla?\(\s*\d+\s*,\s*[\d.]+%\s*,\s*[\d.]+%(?:\s*,\s*[\d.]+)?\s*\)$/i,
        /^(?:none|transparent|[a-z]+)$/i,
      ],
      'font-size': [/^\d+(?:\.\d+)?(?:px|em|rem|%|pt)$/i],
      'font-family': [/^[a-z0-9\s,"'-]+$/i],
      'font-weight': [/^(?:normal|bold|bolder|lighter|\d{3})$/i],
      'font-style': [/^(?:normal|italic|oblique)$/i],
      'text-align': [/^(?:left|right|center|justify)$/i],
      'text-decoration': [/^(?:none|underline|line-through|overline)$/i],
      'line-height': [/^(?:normal|\d+(?:\.\d+)?(?:px|em|rem|%)?)$/i],
      'margin-left': [/^\d+(?:\.\d+)?(?:px|em|rem|%)$/i],
      'padding-left': [/^\d+(?:\.\d+)?(?:px|em|rem|%)$/i],
      'width': [/^\d+(?:\.\d+)?(?:px|em|rem|%)$/i],
      'height': [/^\d+(?:\.\d+)?(?:px|em|rem|%)$/i],
    },
  },
  transformTags: {
    a: (tagName, attributes) => {
      if (typeof attributes.target === 'string' && attributes.target.toLowerCase() === '_blank') {
        return {
          tagName,
          attribs: {
            ...attributes,
            rel: 'noopener noreferrer',
          },
        };
      }
      return { tagName, attribs: attributes };
    },
    img: (tagName, attributes) => {
      const { src, ...safeAttributes } = attributes;
      const isAllowedInlineImage = typeof src === 'string'
        && /^data:image\/(?:png|jpe?g|gif|webp);base64,[a-z0-9+/]+=*$/i.test(src);

      return {
        tagName,
        attribs: src?.startsWith('data:') && !isAllowedInlineImage
          ? safeAttributes
          : attributes,
      };
    },
  },
};

function isValidSafeUrl(value, { allowProjectImage = false } = {}) {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (allowProjectImage && trimmed.startsWith("/project-image/")) {
    return !trimmed.startsWith("//");
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
}));
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ limit: '5mb', extended: true }));

// General rate limiter for all routes
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many requests, please try again later." },
});
app.use(generalLimiter);

// Strict rate limiter for login and password-verified routes
const strictAuthLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many authentication attempts. Please try again in 15 minutes." },
});

const allowedOrigins = [
  process.env.CLIENT_URL, // e.g. production domain when deployed
  ...(process.env.NODE_ENV !== "production"
    ? [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:4000",
        "http://127.0.0.1:4000"
      ]
    : [])
].filter(Boolean);

const hasTrustedOrigin = (req) => {
  const origin = req.get("Origin");
  return Boolean(origin && allowedOrigins.includes(origin));
};

const requireTrustedOrigin = (req, res, next) => {
  if (!hasTrustedOrigin(req)) {
    return res.status(403).json({ success: false, message: "Request origin is not allowed." });
  }
  next();
};

app.use(cors({
  origin: (origin, callback) => {
    // Requests without an Origin header do not need a cross-origin grant.
    if (!origin) {
      return callback(null, true);
    }

    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true
}));

function generateSlug(title) {
  const slug = String(title || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return slug || "post";
}

function ensureUniqueSlug(baseSlug, existingItems = [], excludeId = null) {
  let candidate = baseSlug;
  let counter = 2;
  const hasConflict = (slugToCheck) =>
    existingItems.some(
      (item) =>
        item &&
        (!excludeId || item._id.toString() !== excludeId.toString()) &&
        (item.slug || generateSlug(item.title)) === slugToCheck
    );

  while (hasConflict(candidate)) {
    candidate = `${baseSlug}-${counter}`;
    counter += 1;
  }
  return candidate;
}

app.get("/", (req, res) => {
  res.send("Welcome to PRASHANTH portfolio backend");
});

// ── GET /blogs  (paginated) ─────────────────────────────────────────────────
function isBlogPublished(blog, now = new Date()) {
  if ((blog.status || "production") !== "production") return false;
  if (!blog.publishedAt) return true;
  return new Date(blog.publishedAt) <= now;
}

const ADMIN_JWT_SECRET = process.env.ADMIN_JWT_SECRET;
if (!ADMIN_JWT_SECRET) {
  throw new Error("ADMIN_JWT_SECRET environment variable is required");
}
const isProduction = process.env.NODE_ENV === "production";
const useCrossSiteCookie =
  isProduction || process.env.CLIENT_URL?.startsWith("https://");
const ADMIN_COOKIE_NAME = "admin_v2_token";
const adminCookieOptions = {
  httpOnly: true,
  secure: useCrossSiteCookie,
  sameSite: useCrossSiteCookie ? "none" : "lax",
  maxAge: 24 * 60 * 60 * 1000,
  path: "/",
};

function getCookieValue(req, name) {
  const cookieHeader = req.headers.cookie;
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const [rawKey, ...rawVal] = part.trim().split("=");
    if (rawKey === name) {
      return decodeURIComponent(rawVal.join("="));
    }
  }
  return null;
}

// Auth Middleware: protects all Admin & write endpoints
const verifyAdminToken = (req, res, next) => {
  if (["POST", "PUT", "PATCH", "DELETE"].includes(req.method) && !hasTrustedOrigin(req)) {
    return res.status(403).json({ success: false, message: "Request origin is not allowed." });
  }

  const cookieToken = getCookieValue(req, ADMIN_COOKIE_NAME);
  const authHeader = req.headers.authorization;
  const bearerToken =
    authHeader && authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : null;
  const token = cookieToken || bearerToken;

  if (!token) {
    return res.status(401).json({ success: false, message: "Unauthorized: No token provided" });
  }

  try {
    const decoded = jwt.verify(token, ADMIN_JWT_SECRET);
    req.adminUser = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: "Unauthorized: Token invalid or expired" });
  }
};

const requireAdminIfIncludeDrafts = (req, res, next) => {
  if (req.query.includeDrafts === "true") {
    return verifyAdminToken(req, res, next);
  }
  return next();
};

app.get("/blogs", requireAdminIfIncludeDrafts, async (req, res) => {
  try {
    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 6);
    const { includeDrafts } = req.query;

    const userData = await userModel.findOne({ _id: `${process.env.MONGODBPROFILEID}` });
    if (!userData) {
      return res.status(400).json({ message: "Error" });
    }

    let allBlogs = userData.blogs || [];
    if (includeDrafts !== "true") {
      const now = new Date();
      allBlogs = allBlogs.filter((b) => isBlogPublished(b, now));
    }

    const total      = allBlogs.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const safePage   = Math.min(page, totalPages);
    const start      = (safePage - 1) * limit;
    const paginated  = allBlogs.slice(start, start + limit);
    const responseBlogs = includeDrafts === "true" ? paginated : paginated.map((b) => {
      const obj = b.toObject ? b.toObject() : { ...b };
      delete obj._id;
      delete obj.id;
      return obj;
    });

    return res.status(200).json({
      blogs: responseBlogs,
      currentPage: safePage,
      totalPages,
      total,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Server error" });
  }
});

// ── GET /projects  (paginated) ──────────────────────────────────────────────
app.get("/projects", requireAdminIfIncludeDrafts, async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 6);
    const { includeDrafts } = req.query;

    const userData = await userModel.findOne({
      _id: `${process.env.MONGODBPROFILEID}`,
    });

    if (!userData) {
      return res.status(400).json({ message: "Error" });
    }

    let allProjects = userData.projects || [];
    if (includeDrafts !== "true") {
      allProjects = allProjects.filter((p) => p.status !== "draft");
    }

    const total = allProjects.length;

    const totalPages = Math.ceil(total / limit) || 1;

    const safePage = Math.min(page, totalPages);

    const start = (safePage - 1) * limit;

    const paginated = allProjects.slice(
      start,
      start + limit
    );

    // Get the LAST project from the COMPLETE projects array
    const featuredProject =
      allProjects.length > 0
        ? allProjects[allProjects.length - 1]
        : null;

    const stripIds = (doc) => {
      if (!doc) return doc;
      const obj = doc.toObject ? doc.toObject() : { ...doc };
      delete obj._id;
      delete obj.id;
      return obj;
    };

    const responseProjects = includeDrafts === "true" ? paginated : paginated.map(stripIds);
    const responseFeatured = includeDrafts === "true" ? featuredProject : stripIds(featuredProject);

    return res.status(200).json({
      projects: responseProjects,
      featuredProject: responseFeatured,
      currentPage: safePage,
      totalPages,
      total,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "Server error",
    });
  }
});
app.get("/getAllProjects", verifyAdminToken, async (req, res) => {
  try {
    const userData = await userModel.findOne({
      _id: `${process.env.MONGODBPROFILEID}`,
    });

    if (!userData) {
      return res.status(400).json({ message: "Error" });
    }

    const allProjects = userData.projects || [];

    return res.status(200).json({
      projects: allProjects,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Server error" });
  }
})

app.post("/newBlog", strictAuthLimiter, verifyAdminToken, async (req, res) => {
  let { title, shortdescription, description, imglink, password, status, publishedAt: reqPublishedAt } = req.body;
  const blogStatus = status === "draft" ? "draft" : "production";
  if (description) description = sanitizeHtml(description, sanitizeOptions);
  if (!title || !shortdescription || !description || !imglink || !password) {
    return res.status(404).json({ message: "Please fill all details !" });
  }
  if (!isValidSafeUrl(imglink, { allowProjectImage: true })) {
    return res.status(400).json({ message: "Invalid image URL scheme. Use http(s) or /project-image/." });
  }
  if (!password) {
    return res.status(404).json({ message: "Password is missing !" });
  }

  try {
    const userDetail = await userModel
      .findOne({ _id: `${process.env.MONGODBPROFILEID}` })
      .select("+password");
    const passwordCheck = await bcrypt.compare(
      password,
      userDetail._doc.password
    );
    if (!passwordCheck) {
      return res.status(400).json({ message: "Password is wrong !" });
    }

    let publishedAt = null;
    if (blogStatus === "production") {
      const parsedDate = reqPublishedAt ? new Date(reqPublishedAt) : null;
      publishedAt = parsedDate && !isNaN(parsedDate.getTime()) ? parsedDate : new Date();
    }
    const slug = ensureUniqueSlug(generateSlug(title), userDetail?.blogs || []);

    const updatedBlog = await userModel.findByIdAndUpdate(
      `${process.env.MONGODBPROFILEID}`,
      { $push: { blogs: { title, slug, shortdescription, description, imglink, status: blogStatus, publishedAt } } },
      { new: true }
    );

    return res
      .status(200)
      .json({
        updatedBlog: updatedBlog,
        message: "Successfully added the blog !",
      });
  } catch (error) {
    res
      .status(400)
      .json({ message: "error in adding the new blog! Check the console" });
    console.log(error);
  }
});

app.post("/newProject", strictAuthLimiter, verifyAdminToken, uploadProjectImage.single("image"), async (req, res) => {
  let {
    title,
    shortdescription,
    description,
    websitelink,
    imglink,
    password,
  } = req.body;
  
  if (description) description = sanitizeHtml(description, sanitizeOptions);

  if (!password) {
    return res.status(404).json({ message: "Password is missing !" });
  }
  if (websitelink && !isValidSafeUrl(websitelink)) {
    return res.status(400).json({ message: "Invalid website URL scheme. Use http(s)." });
  }
  if (!req.file && imglink && !isValidSafeUrl(imglink, { allowProjectImage: true })) {
    return res.status(400).json({ message: "Invalid image URL scheme. Use http(s) or /project-image/." });
  }

  try {
    const userDetail = await userModel
      .findOne({ _id: `${process.env.MONGODBPROFILEID}` })
      .select("+password");
    // console.log(userDetail._doc.password);
    // console.log("userDetail keys:", Object.keys(userDetail));
    const passwordCheck = await bcrypt.compare(
      password,
      userDetail._doc.password
    );
    if (!passwordCheck) {
      return res.status(400).json({ message: "Password is wrong !" });
    }
    const { status } = req.body;
    const projectStatus = status === "draft" ? "draft" : "production";
    const projectId = new mongoose.Types.ObjectId();
    const slug = ensureUniqueSlug(generateSlug(title), userDetail?.projects || []);
    const project = {
      _id: projectId,
      title,
      slug,
      shortdescription,
      description,
      websitelink,
      status: projectStatus,
      imglink: req.file ? `/project-image/${projectId}` : imglink,
      ...(req.file && {
        imageData: req.file.buffer,
        imageContentType: req.file.mimetype,
      }),
    };
    const updatedProject = await userModel.findByIdAndUpdate(
      `${process.env.MONGODBPROFILEID}`,
      {
        $push: { projects: project },
      },
      { new: true }
    );

    return res
      .status(200)
      .json({
        updatedProject: updatedProject,
        message: "Successfully added the project !",
      });
  } catch (error) {
    res
      .status(400)
      .json({ message: "error in adding the project! check the console" });
    console.log(error);
  }
});

app.get("/getTop3Projects", async (req, res) => {
  try {
    const userDetail = await userModel
      .findOne({ _id: `${process.env.MONGODBPROFILEID}` })
      .select("top3projects selectedTop3ProjectIds projects");

    if (!userDetail) {
      return res.status(404).json({
        message: "User profile not found!",
      });
    }

    const includeIds = req.query.includeIds === "true";
    const stripIds = (doc) => {
      if (!doc) return doc;
      const obj = doc.toObject ? doc.toObject() : { ...doc };
      delete obj._id;
      delete obj.id;
      return obj;
    };

    const selectedIds = userDetail.selectedTop3ProjectIds || [];
    if (selectedIds.length > 0 && Array.isArray(userDetail.projects)) {
      const resolvedProjects = selectedIds
        .map((id) =>
          userDetail.projects.find(
            (p) => p._id.toString() === id.toString() && p.status !== "draft"
          )
        )
        .filter(Boolean);

      if (resolvedProjects.length > 0) {
        return res.status(200).json({
          projects: includeIds ? resolvedProjects : resolvedProjects.map(stripIds),
          ...(includeIds ? { selectedIds } : {}),
          source: "selected",
        });
      }
    }

    const legacyProjects = userDetail.top3projects || [];
    return res.status(200).json({
      projects: includeIds ? legacyProjects : legacyProjects.map(stripIds),
      ...(includeIds ? { selectedIds } : {}),
      source: "legacy",
    });
  } catch (error) {
    console.error("Error fetching top 3 projects:", error);

    return res.status(500).json({
      message: "Error in fetching projects! Check the console.",
    });
  }
});

app.put("/updateTop3Selection", strictAuthLimiter, verifyAdminToken, async (req, res) => {
  const { projectIds, password } = req.body;

  if (!password) {
    return res.status(400).json({ message: "Password is required !" });
  }

  if (!Array.isArray(projectIds) || projectIds.length > 3) {
    return res
      .status(400)
      .json({ message: "Please select up to 3 projects." });
  }
  if (!projectIds.every((id) => mongoose.Types.ObjectId.isValid(id))) {
    return res.status(400).json({ message: "One or more selected project IDs are invalid." });
  }

  try {
    const userDetail = await userModel
      .findOne({ _id: `${process.env.MONGODBPROFILEID}` })
      .select("+password");

    if (!userDetail) {
      return res.status(404).json({ message: "User profile not found !" });
    }

    const passwordCheck = await bcrypt.compare(password, userDetail._doc.password);
    if (!passwordCheck) {
      return res.status(401).json({ message: "Password is wrong !" });
    }

    const projectIdSet = new Set(projectIds.map((id) => id.toString()));
    if (projectIdSet.size !== projectIds.length) {
      return res.status(400).json({ message: "Please select each project only once." });
    }

    const projects = userDetail.projects || [];
    const selectedProjects = projectIds.map((projectId) =>
      projects.find(
        (project) =>
          project._id.toString() === projectId.toString() &&
          project.status !== "draft"
      )
    );
    if (selectedProjects.some((project) => !project)) {
      return res.status(400).json({ message: "Select existing, published projects only." });
    }

    const selectedProjectIds = new Set(
      selectedProjects.map((project) => project._id.toString())
    );
    const slugCandidates = [
      ...projects.filter(
        (project) => !selectedProjectIds.has(project._id.toString())
      ),
      ...(userDetail.top3projects || []),
    ];
    selectedProjects.forEach((project) => {
      project.slug = ensureUniqueSlug(
        generateSlug(project.title),
        slugCandidates
      );
      slugCandidates.push(project);
    });

    userDetail.selectedTop3ProjectIds = projectIds;
    const updated = await userDetail.save();

    return res.status(200).json({
      message: "Top 3 projects selection updated successfully !",
      selectedIds: updated.selectedTop3ProjectIds || [],
    });
  } catch (error) {
    console.error("Error updating top 3 selection:", error);
    return res.status(500).json({
      message: "Error updating top 3 selection! Check the console.",
    });
  }
});

app.post("/newTop3Projects", strictAuthLimiter, verifyAdminToken, async (req, res) => {
  let {
    title,
    shortdescription,
    description,
    websitelink,
    imglink,
    password,
  } = req.body;

  if (description) description = sanitizeHtml(description, sanitizeOptions);

  if (!password) {
    return res.status(404).json({ message: "Password is missing !" });
  }
  if (websitelink && !isValidSafeUrl(websitelink)) {
    return res.status(400).json({ message: "Invalid website URL scheme. Use http(s)." });
  }
  if (imglink && !isValidSafeUrl(imglink, { allowProjectImage: true })) {
    return res.status(400).json({ message: "Invalid image URL scheme. Use http(s) or /project-image/." });
  }

  try {
    const userDetail = await userModel
      .findOne({ _id: `${process.env.MONGODBPROFILEID}` })
      .select("+password");
    // console.log(userDetail._doc.password);
    // console.log("userDetail keys:", Object.keys(userDetail));
    const passwordCheck = await bcrypt.compare(
      password,
      userDetail._doc.password
    );
    if (!passwordCheck) {
      return res.status(400).json({ message: "Password is wrong !" });
    }
    const updatedProject = await userModel.findByIdAndUpdate(
      `${process.env.MONGODBPROFILEID}`,
      {
        $push: {
          top3projects: {
            title,
            slug: ensureUniqueSlug(
              generateSlug(title),
              [...(userDetail.projects || []), ...(userDetail.top3projects || [])]
            ),
            shortdescription,
            description,
            websitelink,
            imglink,
          },
        },
      },
      { new: true }
    );

    return res.status(200).json(updatedProject);
  } catch (error) {
    res
      .status(400)
      .json({ message: "error in adding the project! check the console" });
    console.log(error);
  }
});

app.put("/editTop3Project/:id", strictAuthLimiter, verifyAdminToken, async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid ID format." });
  }
  let { title, shortdescription, description, websitelink, imglink, password } = req.body;

  if (!password) {
    return res.status(400).json({ message: "Password is required !" });
  }
  if (!title || !description || !websitelink || !imglink) {
    return res.status(400).json({ message: "Please fill all required fields !" });
  }
  if (!isValidSafeUrl(websitelink)) {
    return res.status(400).json({ message: "Invalid website URL scheme. Use http(s)." });
  }
  if (!isValidSafeUrl(imglink, { allowProjectImage: true })) {
    return res.status(400).json({ message: "Invalid image URL scheme. Use http(s) or /project-image/." });
  }

  if (description) description = sanitizeHtml(description, sanitizeOptions);

  try {
    const userDetail = await userModel
      .findOne({ _id: `${process.env.MONGODBPROFILEID}` })
      .select("+password");

    const passwordCheck = await bcrypt.compare(password, userDetail._doc.password);
    if (!passwordCheck) {
      return res.status(401).json({ message: "Password is wrong !" });
    }

    const slug = ensureUniqueSlug(
      generateSlug(title),
      [...(userDetail.projects || []), ...(userDetail.top3projects || [])],
      id
    );
    const updated = await userModel.findOneAndUpdate(
      { _id: `${process.env.MONGODBPROFILEID}`, "top3projects._id": id },
      {
        $set: {
          "top3projects.$.title": title,
          "top3projects.$.slug": slug,
          "top3projects.$.shortdescription": shortdescription,
          "top3projects.$.description": description,
          "top3projects.$.websitelink": websitelink,
          "top3projects.$.imglink": imglink,
        },
      },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Top 3 Project not found !" });
    }

    return res.status(200).json({ message: "Top 3 Project updated successfully !", updatedProjects: updated.top3projects });
  } catch (error) {
    res.status(500).json({ message: "Error updating Top 3 Project. Check the console." });
    console.log(error);
  }
});

app.put("/editBlog/:id", strictAuthLimiter, verifyAdminToken, async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid ID format." });
  }
  let { title, shortdescription, description, imglink, password, status, publishedAt: reqPublishedAt } = req.body;

  if (!password) {
    return res.status(400).json({ message: "Password is required !" });
  }
  if (!title || !shortdescription || !description || !imglink) {
    return res.status(400).json({ message: "Please fill all fields !" });
  }
  if (!isValidSafeUrl(imglink, { allowProjectImage: true })) {
    return res.status(400).json({ message: "Invalid image URL scheme. Use http(s) or /project-image/." });
  }

  if (description) description = sanitizeHtml(description, sanitizeOptions);

  const updateFields = {
    "blogs.$.title": title,
    "blogs.$.shortdescription": shortdescription,
    "blogs.$.description": description,
    "blogs.$.imglink": imglink,
  };
  if (status) {
    updateFields["blogs.$.status"] = status === "draft" ? "draft" : "production";
  }

  try {
    const userDetail = await userModel
      .findOne({ _id: `${process.env.MONGODBPROFILEID}` })
      .select("+password");

    const passwordCheck = await bcrypt.compare(password, userDetail._doc.password);
    if (!passwordCheck) {
      return res.status(401).json({ message: "Password is wrong !" });
    }

    const existingBlog = userDetail.blogs?.find((b) => b._id.toString() === id);
    if (reqPublishedAt !== undefined) {
      if (reqPublishedAt === null || reqPublishedAt === "") {
        updateFields["blogs.$.publishedAt"] = status === "production" ? new Date() : null;
      } else {
        const parsedDate = new Date(reqPublishedAt);
        if (!isNaN(parsedDate.getTime())) {
          updateFields["blogs.$.publishedAt"] = parsedDate;
        }
      }
    } else if (status === "production" && existingBlog && !existingBlog.publishedAt) {
      updateFields["blogs.$.publishedAt"] = new Date();
    }
    updateFields["blogs.$.slug"] = ensureUniqueSlug(
      generateSlug(title),
      userDetail.blogs || [],
      id
    );

    const updated = await userModel.findOneAndUpdate(
      { _id: `${process.env.MONGODBPROFILEID}`, "blogs._id": id },
      {
        $set: updateFields,
      },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Blog not found !" });
    }

    return res.status(200).json({ message: "Blog updated successfully !", updatedBlogs: updated.blogs });
  } catch (error) {
    res.status(500).json({ message: "Error updating blog. Check the console." });
    console.log(error);
  }
});

app.delete("/deleteBlog/:id", strictAuthLimiter, verifyAdminToken, async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid ID format." });
  }
  const { password } = req.body;

  if (!password) {
    return res.status(400).json({ message: "Password is required !" });
  }

  try {
    const userDetail = await userModel
      .findOne({ _id: `${process.env.MONGODBPROFILEID}` })
      .select("+password");

    const passwordCheck = await bcrypt.compare(password, userDetail._doc.password);
    if (!passwordCheck) {
      return res.status(401).json({ message: "Password is wrong !" });
    }

    const updated = await userModel.findByIdAndUpdate(
      `${process.env.MONGODBPROFILEID}`,
      { $pull: { blogs: { _id: id } } },
      { new: true }
    );

    return res.status(200).json({ message: "Blog deleted successfully !", updatedBlogs: updated.blogs });
  } catch (error) {
    res.status(500).json({ message: "Error deleting blog. Check the console." });
    console.log(error);
  }
});

app.put("/editProject/:id", strictAuthLimiter, verifyAdminToken, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid ID format." });
    }
    let { title, shortdescription, description, websitelink, imglink, password } = req.body;

    // 1. Input Validations
    if (!password) {
      return res.status(400).json({ message: "Password is required !" });
    }
    if (!title || !description || !websitelink || !imglink) {
      return res.status(400).json({ message: "Please fill all required fields !" });
    }
    if (!isValidSafeUrl(websitelink)) {
      return res.status(400).json({ message: "Invalid website URL scheme. Use http(s)." });
    }
    if (!isValidSafeUrl(imglink, { allowProjectImage: true })) {
      return res.status(400).json({ message: "Invalid image URL scheme. Use http(s) or /project-image/." });
    }

    // 2. Sanitize Description
    if (description && typeof sanitizeHtml === "function") {
      description = sanitizeHtml(description, sanitizeOptions);
    }

    // 3. Verify MONGODBPROFILEID exists in environment variables
    const profileId = process.env.MONGODBPROFILEID;
    if (!profileId) {
      console.error("MONGODBPROFILEID is not defined in environment variables!");
      return res.status(500).json({ message: "Server environment variable configuration error." });
    }

    // 4. Fetch User Profile
    const userDetail = await userModel.findById(profileId).select("+password");
    if (!userDetail) {
      return res.status(440).json({ message: "User profile not found in database." });
    }

    // 5. Compare Password (access property directly, NOT via ._doc)
    const passwordCheck = await bcrypt.compare(password, userDetail.password);
    if (!passwordCheck) {
      return res.status(401).json({ message: "Password is wrong !" });
    }

    const { status } = req.body;
    const slug = ensureUniqueSlug(
      generateSlug(title),
      userDetail.projects || [],
      id
    );
    const updateFields = {
      "projects.$.title": title,
      "projects.$.slug": slug,
      "projects.$.shortdescription": shortdescription,
      "projects.$.description": description,
      "projects.$.websitelink": websitelink,
      "projects.$.imglink": imglink,
    };
    if (status) {
      updateFields["projects.$.status"] = status === "draft" ? "draft" : "production";
    }

    // 6. Update Project Subdocument
    const updated = await userModel.findOneAndUpdate(
      { _id: profileId, "projects._id": id },
      {
        $set: updateFields,
      },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Project not found !" });
    }

    return res.status(200).json({
      message: "Project updated successfully !",
      updatedProjects: updated.projects,
    });

  } catch (error) {
    console.error("Error in /editProject/:id route:", error);
    return res.status(500).json({
      message: "Error updating project. Check the server logs.",
    });
  }
});

app.delete("/deleteProject/:id", strictAuthLimiter, verifyAdminToken, async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid ID format." });
  }
  const { password } = req.body;

  if (!password) {
    return res.status(400).json({ message: "Password is required !" });
  }

  try {
    const userDetail = await userModel
      .findOne({ _id: `${process.env.MONGODBPROFILEID}` })
      .select("+password");

    const passwordCheck = await bcrypt.compare(password, userDetail._doc.password);
    if (!passwordCheck) {
      return res.status(401).json({ message: "Password is wrong !" });
    }

    const updated = await userModel.findByIdAndUpdate(
      `${process.env.MONGODBPROFILEID}`,
      {
        $pull: {
          projects: { _id: id },
          selectedTop3ProjectIds: id,
        },
      },
      { new: true }
    );

    return res.status(200).json({ message: "Project deleted successfully !", updatedProjects: updated.projects });
  } catch (error) {
    res.status(500).json({ message: "Error deleting project. Check the console." });
    console.log(error);
  }
});

app.get("/blog/post/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const user = await userModel.findOne(
      { _id: process.env.MONGODBPROFILEID },
      { blogs: 1 }
    );
    if (!user || !user.blogs) {
      return res.status(404).json({ message: "Blog not found" });
    }

    const now = new Date();
    const publicBlogs = user.blogs.filter((b) => isBlogPublished(b, now));
    const blogIndex = publicBlogs.findIndex(
      (b) => b.slug === id || generateSlug(b.title) === id
    );

    if (blogIndex === -1) {
      return res.status(404).json({ message: "Blog not found" });
    }

    const blogData = publicBlogs[blogIndex].toObject
      ? publicBlogs[blogIndex].toObject()
      : { ...publicBlogs[blogIndex] };

    // blogNumber matching the 1-based index on Blogs page
    blogData.blogNumber = blogIndex + 1;
    delete blogData._id;
    delete blogData.id;

    res.status(200).json(blogData);
  } catch (error) {
    console.error("Error in /blog/post/:id route:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

app.get("/project/post/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const user = await userModel.findOne(
      { _id: process.env.MONGODBPROFILEID },
      { projects: 1, top3projects: 1 }
    );
    if (!user || (!user.projects && !user.top3projects)) {
      return res.status(404).json({ message: "Project not found" });
    }

    const publicProjects = (user.projects || []).filter((p) => p.status !== "draft");
    const legacyProjects = user.top3projects || [];
    const project =
      (mongoose.Types.ObjectId.isValid(id) &&
        (publicProjects.find((p) => p._id.toString() === id) ||
          legacyProjects.find((p) => p._id.toString() === id))) ||
      publicProjects.find((p) => p.slug === id) ||
      legacyProjects.find((p) => p.slug === id) ||
      publicProjects.find((p) => generateSlug(p.title) === id) ||
      legacyProjects.find((p) => generateSlug(p.title) === id);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    const projectData = project.toObject ? project.toObject() : { ...project };
    const projectIndex = publicProjects.indexOf(project);
    projectData.projectNumber = projectIndex === -1 ? null : projectIndex + 1;
    delete projectData._id;
    delete projectData.id;

    return res.status(200).json(projectData);
  } catch (error) {
    console.error("Error in /project/post/:id route:", error);
    res.status(500).json({ message: "Server Error" });
  }
});

app.get("/project-image/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid ID format." });
    }
    const user = await userModel
      .findOne(
        {
          _id: process.env.MONGODBPROFILEID,
          "projects._id": req.params.id,
        },
        { "projects.$": 1 }
      )
      .select("+projects.imageData +projects.imageContentType");
    const project = user?.projects?.[0];

    if (!project?.imageData || !project.imageContentType) {
      return res.status(404).json({ message: "Project image not found." });
    }

    res.set("Cache-Control", "public, max-age=86400");
    res.set("X-Content-Type-Options", "nosniff");
    return res.type(project.imageContentType).send(project.imageData);
  } catch (error) {
    console.error("Error fetching project image:", error);
    return res.status(500).json({ message: "Error fetching project image." });
  }
});

app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    const status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    return res.status(status).json({
      message: status === 413 ? "Image must be 5 MB or smaller." : error.message,
    });
  }
  if (error && error.statusCode === 400) {
    return res.status(400).json({ message: error.message });
  }
  return next(error);
});


// Quick toggle status between draft & production

// Quick toggle project status between draft & production
app.patch("/toggleProjectStatus/:id", strictAuthLimiter, verifyAdminToken, async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid ID format." });
  }
  const { password, status } = req.body;

  if (!password) {
    return res.status(400).json({ message: "Password is required !" });
  }
  if (!status || !["draft", "production"].includes(status)) {
    return res.status(400).json({ message: "Status must be 'draft' or 'production' !" });
  }

  try {
    const userDetail = await userModel
      .findOne({ _id: `${process.env.MONGODBPROFILEID}` })
      .select("+password");
    const passwordCheck = await bcrypt.compare(password, userDetail.password || userDetail._doc?.password);
    if (!passwordCheck) {
      return res.status(401).json({ message: "Password is wrong !" });
    }

    const updated = await userModel.findOneAndUpdate(
      { _id: `${process.env.MONGODBPROFILEID}`, "projects._id": id },
      { $set: { "projects.$.status": status } },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Project not found !" });
    }

    return res.status(200).json({
      message: `Project status changed to ${status}!`,
      updatedProjects: updated.projects,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
});

app.patch("/toggleBlogStatus/:id", strictAuthLimiter, verifyAdminToken, async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid ID format." });
  }
  const { password, status } = req.body;

  if (!password) {
    return res.status(400).json({ message: "Password is required !" });
  }
  if (!status || !["draft", "production"].includes(status)) {
    return res.status(400).json({ message: "Status must be 'draft' or 'production' !" });
  }

  try {
    const userDetail = await userModel
      .findOne({ _id: `${process.env.MONGODBPROFILEID}` })
      .select("+password");
    const passwordCheck = await bcrypt.compare(password, userDetail.password || userDetail._doc?.password);
    if (!passwordCheck) {
      return res.status(401).json({ message: "Password is wrong !" });
    }

    const existingBlog = userDetail.blogs?.find((b) => b._id.toString() === id);
    const updateFields = { "blogs.$.status": status };
    if (status === "production" && existingBlog && !existingBlog.publishedAt) {
      updateFields["blogs.$.publishedAt"] = new Date();
    }

    const updated = await userModel.findOneAndUpdate(
      { _id: `${process.env.MONGODBPROFILEID}`, "blogs._id": id },
      { $set: updateFields },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Blog not found !" });
    }

    return res.status(200).json({
      message: `Blog status changed to ${status}!`,
      updatedBlogs: updated.blogs,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
});


// ── ADMIN V2 AUTH & PROTECTED ENDPOINTS ──────────────────────────────────────

// Admin Login Route: checks username and password using bcrypt
app.post("/api/admin/login", requireTrustedOrigin, strictAuthLimiter, async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, message: "Please provide both username and password." });
  }

  try {
    const userDetail = await userModel
      .findOne({ _id: `${process.env.MONGODBPROFILEID}` })
      .select("+password");

    if (!userDetail) {
      return res.status(404).json({ success: false, message: "Admin profile not found." });
    }

    // Expected username: database userDetail.username OR env ADMIN_USERNAME (fallback 'admin')
    const configuredUsername = (userDetail.username || process.env.ADMIN_USERNAME || "admin").trim().toLowerCase();
    const inputUsername = username.trim().toLowerCase();

    if (inputUsername !== configuredUsername) {
      return res.status(401).json({ success: false, message: "Invalid username or password." });
    }

    // Validate password using bcrypt
    const passwordCheck = await bcrypt.compare(
      password,
      userDetail.password || userDetail._doc?.password
    );

    if (!passwordCheck) {
      return res.status(401).json({ success: false, message: "Invalid username or password." });
    }

    // Generate signed JWT valid for 24h
    const token = jwt.sign(
      { id: userDetail._id, username: configuredUsername, role: "admin" },
      ADMIN_JWT_SECRET,
      { expiresIn: "24h" }
    );

    res.cookie(ADMIN_COOKIE_NAME, token, adminCookieOptions);

    return res.status(200).json({
      success: true,
      message: "Login successful!",
      username: configuredUsername,
      token,
    });
  } catch (error) {
    console.error("Admin Login Error:", error);
    return res.status(500).json({ success: false, message: "Server error during login." });
  }
});

// Admin Logout Route: clears the HttpOnly session cookie
app.post("/api/admin/logout", requireTrustedOrigin, (req, res) => {
  res.clearCookie(ADMIN_COOKIE_NAME, {
    httpOnly: true,
    secure: useCrossSiteCookie,
    sameSite: useCrossSiteCookie ? "none" : "lax",
    path: "/",
  });
  return res.status(200).json({ success: true, message: "Logged out." });
});

// Admin Verify Token: checks if current saved token is still valid
app.get("/api/admin/verify", verifyAdminToken, (req, res) => {
  return res.status(200).json({
    success: true,
    user: req.adminUser
  });
});

// Admin-only: Fetch all collections and documents from MongoDB
app.get("/api/admin/mongodb-data", verifyAdminToken, async (req, res) => {
  try {
    const db = mongoose.connection.db;
    if (!db) {
      return res.status(503).json({ success: false, message: "Database not connected." });
    }

    const collectionsInfo = await db.listCollections().toArray();
    const collections = await Promise.all(
      collectionsInfo.map(async (col) => {
        const docs = await db.collection(col.name).find({}).toArray();
        const sanitizedDocs = docs.map((doc) => {
          const clone = { ...doc };
          if (clone.password) {
            clone.password = "[REDACTED]";
          }
          if (Array.isArray(clone.projects)) {
            clone.projects = clone.projects.map((p) => {
              if (p && p.imageData) {
                return { ...p, imageData: "[Binary Buffer]" };
              }
              return p;
            });
          }
          if (Array.isArray(clone.top3projects)) {
            clone.top3projects = clone.top3projects.map((p) => {
              if (p && p.imageData) {
                return { ...p, imageData: "[Binary Buffer]" };
              }
              return p;
            });
          }
          return clone;
        });

        return {
          name: col.name,
          count: sanitizedDocs.length,
          documents: sanitizedDocs,
        };
      })
    );

    return res.status(200).json({
      success: true,
      database: db.databaseName,
      collections,
    });
  } catch (error) {
    console.error("MongoDB Data Fetch Error:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch MongoDB data." });
  }
});

mongoose
  .connect(`${process.env.MONGODBURI}`)
  .then(() => {
    console.log("Connected to the db successfully");
    app.listen(port, (req, res) => {
      console.log(`Listening on port ${port}`);
    });
  })
  .catch((err) => {
    console.log(err);
  });
