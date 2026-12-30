import { validationResult } from "express-validator";
import { Inquiry } from "../models/Inquiry.js";
import { sendInquiryNotification } from "../utils/mailer.js";

// Public: POST /api/contact
export async function submitInquiry(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: errors.array()[0].msg,
        errors: errors.array(),
      });
    }

    const inquiry = await Inquiry.create({
      name: req.body.name.trim(),
      email: req.body.email.trim().toLowerCase(),
      businessName: (req.body.businessName || "").trim(),
      projectType: req.body.projectType.trim(),
      budget: (req.body.budget || "").trim(),
      message: req.body.message.trim(),
      status: "New",
    });

    // Optional SMTP email — never blocks or fails the request
    sendInquiryNotification(inquiry).catch(() => {});

    return res.status(201).json({
      message: "Your inquiry has been received. We will get back to you soon.",
      inquiryId: inquiry._id,
    });
  } catch (err) {
    return next(err);
  }
}

// Admin: GET /api/admin/inquiries
export async function adminListInquiries(req, res, next) {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const sortDir = req.query.sort === "oldest" ? 1 : -1;

    const filter = {};
    if (req.query.status && req.query.status !== "ALL") {
      filter.status = String(req.query.status);
    }

    if (req.query.q && String(req.query.q).trim()) {
      const q = String(req.query.q).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(q, "i");
      filter.$or = [
        { name: regex },
        { email: regex },
        { businessName: regex },
        { projectType: regex },
        { message: regex },
      ];
    }

    const [inquiries, filteredTotal, total, newCount, inProgressCount, completedCount] =
      await Promise.all([
        Inquiry.find(filter)
          .sort({ createdAt: sortDir })
          .skip((page - 1) * limit)
          .limit(limit)
          .lean(),
        Inquiry.countDocuments(filter),
        Inquiry.countDocuments({}),
        Inquiry.countDocuments({ status: "New" }),
        Inquiry.countDocuments({ status: "In Progress" }),
        Inquiry.countDocuments({ status: "Completed" }),
      ]);

    return res.json({
      inquiries,
      pagination: {
        page,
        limit,
        total: filteredTotal,
        pages: Math.max(1, Math.ceil(filteredTotal / limit)),
      },
      summary: {
        total,
        new: newCount,
        inProgress: inProgressCount,
        completed: completedCount,
      },
    });
  } catch (err) {
    return next(err);
  }
}

// Admin: GET /api/admin/inquiries/:id
export async function adminGetInquiryById(req, res, next) {
  try {
    const inquiry = await Inquiry.findById(req.params.id).lean();
    if (!inquiry) {
      return res.status(404).json({ message: "Inquiry not found." });
    }
    return res.json({ inquiry });
  } catch (err) {
    return next(err);
  }
}

// Admin: PATCH /api/admin/inquiries/:id
export async function adminUpdateInquiry(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const updates = {};
    if (req.body.status !== undefined) updates.status = req.body.status;
    if (req.body.notes !== undefined) updates.notes = req.body.notes;

    const inquiry = await Inquiry.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!inquiry) {
      return res.status(404).json({ message: "Inquiry not found." });
    }

    return res.json({ inquiry });
  } catch (err) {
    return next(err);
  }
}

// Admin: DELETE /api/admin/inquiries/:id
export async function adminDeleteInquiry(req, res, next) {
  try {
    const inquiry = await Inquiry.findByIdAndDelete(req.params.id);
    if (!inquiry) {
      return res.status(404).json({ message: "Inquiry not found." });
    }
    return res.json({ message: "Inquiry deleted successfully." });
  } catch (err) {
    return next(err);
  }
}
