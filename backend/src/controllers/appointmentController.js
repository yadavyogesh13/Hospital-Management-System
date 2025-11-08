const { Op } = require('sequelize');
const { sequelize } = require('../config/database');
const Appointment = require("../models/Appointment");
const Patient = require("../models/Patient");
const User = require("../models/User");
const { validationResult } = require("express-validator");

class AppointmentController {
  // Create new appointment
  async createAppointment(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array(),
        });
      }

      const { doctorId, appointmentDate, duration, type, reason } = req.body;

      // For patient role, get patientId from their user record
      let patientId;
      if (req.user.role === "patient") {
        const patient = await Patient.findOne({
          where: { userId: req.user.userId },
        });
        if (!patient) {
          return res.status(404).json({
            success: false,
            message: "Patient profile not found",
          });
        }
        patientId = patient.id;
      }

      // Check if doctor exists and is actually a doctor
      const doctor = await User.findOne({
        where: {
          id: doctorId,
          role: "doctor",
          isActive: true,
        },
      });

      if (!doctor) {
        return res.status(404).json({
          success: false,
          message: "Doctor not found or not available",
        });
      }

      // Convert appointment date to Date object
      const appointmentDateTime = new Date(appointmentDate);
      const appointmentEndTime = new Date(
        appointmentDateTime.getTime() + (duration || 30) * 60000
      );

      // Check for scheduling conflicts
      const existingAppointments = await Appointment.findAll({
        where: {
          doctorId,
          status: ["scheduled", "confirmed"],
          [Op.or]: [
            {
              // New appointment starts during existing appointment
              appointmentDate: {
                [Op.lt]: appointmentEndTime,
              },
              [Op.and]: [
                sequelize.literal(
                  `DATE_ADD(appointmentDate, INTERVAL duration MINUTE) > '${appointmentDateTime.toISOString()}'`
                ),
              ],
            },
            {
              // Existing appointment starts during new appointment
              appointmentDate: {
                [Op.gt]: appointmentDateTime,
                [Op.lt]: appointmentEndTime,
              },
            },
          ],
        },
      });

      if (existingAppointments.length > 0) {
        return res.status(409).json({
          success: false,
          message:
            "Doctor is not available at this time. Please choose a different time slot.",
        });
      }

      // Create appointment
      const appointment = await Appointment.create({
        patientId,
        doctorId,
        appointmentDate: appointmentDateTime,
        duration: duration || 30,
        type: type || "consultation",
        reason,
        status: "scheduled",
      });

      // Get populated appointment data
      const populatedAppointment = await Appointment.findByPk(appointment.id, {
        include: [
          {
            model: Patient,
            include: [
              {
                model: User,
                attributes: ["id", "firstName", "lastName", "email"],
              },
            ],
          },
          {
            model: User,
            as: "Doctor",
            attributes: ["id", "firstName", "lastName", "email"],
          },
        ],
      });

      res.status(201).json({
        success: true,
        message: "Appointment booked successfully",
        data: populatedAppointment,
      });
    } catch (error) {
      console.error("Create appointment error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }

  // Get appointments for patient
  async getPatientAppointments(req, res) {
    try {
      const patient = await Patient.findOne({
        where: { userId: req.user.userId },
      });

      if (!patient) {
        return res.status(404).json({
          success: false,
          message: "Patient not found",
        });
      }

      const appointments = await Appointment.findAll({
        where: { patientId: patient.id },
        include: [
          {
            model: User,
            as: "Doctor",
            attributes: ["id", "firstName", "lastName", "email"],
          },
        ],
        order: [["appointmentDate", "DESC"]],
      });

      res.json({
        success: true,
        data: appointments,
      });
    } catch (error) {
      console.error("Get patient appointments error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }

  // Get appointments for doctor
  async getDoctorAppointments(req, res) {
    try {
      const appointments = await Appointment.findAll({
        where: { doctorId: req.user.userId },
        include: [
          {
            model: Patient,
            include: [
              {
                model: User,
                attributes: ["id", "firstName", "lastName", "email"],
              },
            ],
          },
        ],
        order: [["appointmentDate", "DESC"]],
      });

      res.json({
        success: true,
        data: appointments,
      });
    } catch (error) {
      console.error("Get doctor appointments error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }

  // Get all appointments (for admin/staff)
  async getAllAppointments(req, res) {
    try {
      const appointments = await Appointment.findAll({
        include: [
          {
            model: Patient,
            include: [
              {
                model: User,
                attributes: ["id", "firstName", "lastName", "email"],
              },
            ],
          },
          {
            model: User,
            as: "Doctor",
            attributes: ["id", "firstName", "lastName", "email"],
          },
        ],
        order: [["appointmentDate", "DESC"]],
      });

      res.json({
        success: true,
        data: appointments,
      });
    } catch (error) {
      console.error("Get all appointments error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }

  // Update appointment status
  async updateAppointmentStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const appointment = await Appointment.findByPk(id);
      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: "Appointment not found",
        });
      }

      await appointment.update({ status });

      res.json({
        success: true,
        message: "Appointment status updated successfully",
        data: appointment,
      });
    } catch (error) {
      console.error("Update appointment status error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }

  // Cancel appointment
  async cancelAppointment(req, res) {
    try {
      const { id } = req.params;

      const appointment = await Appointment.findByPk(id);
      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: "Appointment not found",
        });
      }

      // Check if user owns the appointment or is admin/staff
      const patient = await Patient.findOne({
        where: { userId: req.user.userId },
      });
      if (req.user.role === "patient" && appointment.patientId !== patient.id) {
        return res.status(403).json({
          success: false,
          message: "Access denied",
        });
      }

      await appointment.update({ status: "cancelled" });

      res.json({
        success: true,
        message: "Appointment cancelled successfully",
        data: appointment,
      });
    } catch (error) {
      console.error("Cancel appointment error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }
}

module.exports = new AppointmentController();
