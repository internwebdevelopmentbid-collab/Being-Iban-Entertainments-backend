import mongoose from "mongoose";
import Contact from "../models/Contact.js";
import sendContactEmail from "../utils/sendContactEmail.js";

/**
 * Validate email format.
 */
const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

/**
 * CREATE CONTACT
 * POST /api/contact
 *
 * Public contact form submission.
 */
export const createContact = async (req, res) => {
  try {
    const { name, email, phone, message } = req.body || {};

    if (
      name === undefined ||
      email === undefined ||
      phone === undefined ||
      message === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, email, phone and message are required.",
      });
    }

    const cleanName = String(name).trim();
    const cleanEmail = String(email).trim().toLowerCase();
    const cleanPhone = String(phone).trim();
    const cleanMessage = String(message).trim();

    if (!cleanName || !cleanEmail || !cleanPhone || !cleanMessage) {
      return res.status(400).json({
        success: false,
        message: "All contact fields are required.",
      });
    }

    if (cleanName.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Name cannot exceed 100 characters.",
      });
    }

    if (cleanEmail.length > 254) {
      return res.status(400).json({
        success: false,
        message: "Email address is too long.",
      });
    }

    if (cleanPhone.length > 30) {
      return res.status(400).json({
        success: false,
        message: "Phone number cannot exceed 30 characters.",
      });
    }

    if (cleanMessage.length > 5000) {
      return res.status(400).json({
        success: false,
        message: "Message cannot exceed 5000 characters.",
      });
    }

    if (!isValidEmail(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    // Save contact inquiry first.
    const contact = await Contact.create({
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      message: cleanMessage,
      status: "Not Contacted",
      tags: [],
    });

    // Email failure must not undo a saved inquiry.
    let emailSent = false;

    try {
      await sendContactEmail(contact);

      emailSent = true;

      console.log(
        `Contact confirmation email sent. Contact ID: ${contact._id}`,
      );
    } catch (emailError) {
      console.error("Contact confirmation email failed:", emailError.message);
    }

    return res.status(201).json({
      success: true,
      message: emailSent
        ? "Inquiry submitted successfully. A confirmation email has been sent."
        : "Inquiry submitted successfully. Email confirmation could not be sent, but our team has received your inquiry.",
      emailSent,
      data: {
        id: contact._id,
        createdAt: contact.createdAt,
      },
    });
  } catch (error) {
    console.error("Create contact error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to submit inquiry. Please try again later.",
    });
  }
};

/**
 * GET ALL CONTACTS
 * GET /api/contact
 *
 * Admin only.
 */
export const getContacts = async (req, res) => {
  try {
    const contacts = await Contact.find().sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: contacts.length,
      data: contacts,
    });
  } catch (error) {
    console.error("Get contacts error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch contact inquiries.",
    });
  }
};

/**
 * GET SINGLE CONTACT
 * GET /api/contact/:id
 *
 * Admin only.
 */
export const getContactById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid contact ID.",
      });
    }

    const contact = await Contact.findById(req.params.id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact inquiry not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: contact,
    });
  } catch (error) {
    console.error("Get contact error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch contact inquiry.",
    });
  }
};

/**
 * UPDATE CONTACT
 * PATCH /api/contact/:id
 *
 * Admin only.
 */
export const updateContact = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid contact ID.",
      });
    }

    const { status, tags } = req.body || {};
    const updateData = {};

    const allowedStatuses = [
      "New",
      "Not Contacted",
      "Contacted",
      "In Progress",
      "Follow Up",
      "Converted",
      "Not Interested",
    ];

    if (status !== undefined) {
      if (typeof status !== "string" || !allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid contact status.",
        });
      }

      updateData.status = status;
    }

    if (tags !== undefined) {
      if (!Array.isArray(tags)) {
        return res.status(400).json({
          success: false,
          message: "Tags must be an array.",
        });
      }

      const cleanTags = tags
        .filter((tag) => typeof tag === "string")
        .map((tag) => tag.trim())
        .filter(Boolean);

      if (cleanTags.length > 30) {
        return res.status(400).json({
          success: false,
          message: "A maximum of 30 tags is allowed.",
        });
      }

      if (cleanTags.some((tag) => tag.length > 50)) {
        return res.status(400).json({
          success: false,
          message: "Tags cannot exceed 50 characters.",
        });
      }

      updateData.tags = [...new Set(cleanTags)];
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No update data provided.",
      });
    }

    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      {
        $set: updateData,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact inquiry not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Contact updated successfully.",
      data: contact,
    });
  } catch (error) {
    console.error("Update contact error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update contact.",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

/**
 * DELETE CONTACT
 * DELETE /api/contact/:id
 *
 * Admin only.
 */
export const deleteContact = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid contact ID.",
      });
    }

    const contact = await Contact.findByIdAndDelete(req.params.id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact inquiry not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Contact inquiry deleted successfully.",
    });
  } catch (error) {
    console.error("Delete contact error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete contact inquiry.",
    });
  }
};
