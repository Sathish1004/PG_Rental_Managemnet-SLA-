import { Booking, PG, User } from "../models/index.js";

// @desc    Create new booking
// @route   POST /api/bookings
// @access  Private
export const createBooking = async (req, res, next) => {
  try {
    const { pgId, checkIn, duration, notes } = req.body;

    // Check if PG exists
    const pgData = await PG.findByPk(pgId);

    if (!pgData) {
      return res.status(404).json({
        success: false,
        message: "PG not found",
      });
    }

    // Check availability
    if (pgData.availableCapacity <= 0) {
      return res.status(400).json({
        success: false,
        message: "No rooms available in this PG",
      });
    }

    // Calculate total amount
    const totalAmount = pgData.price * duration;

    // Create booking
    const booking = await Booking.create({
      userId: req.user.id,
      pgId,
      checkIn,
      duration,
      totalAmount,
      notes,
    });

    // Decrease available capacity
    pgData.availableCapacity -= 1;
    await pgData.save();

    // Fetch populated booking data
    const populatedBooking = await Booking.findByPk(booking.id, {
      include: [
        { model: PG, attributes: ["title", "address", "city", "price"] },
        { model: User, attributes: ["name", "email", "phone"] }
      ]
    });

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: populatedBooking,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's bookings
// @route   GET /api/bookings/user
// @access  Private
export const getUserBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.findAll({
      where: { userId: req.user.id },
      include: [
        { model: PG, attributes: ["title", "address", "city", "price", "images"] }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single booking
// @route   GET /api/bookings/:id
// @access  Private
export const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findByPk(req.params.id, {
      include: [
        { model: PG, as: 'PG', attributes: ["title", "address", "city", "price", "images", "contactPhone", "ownerId"] },
        { model: User, attributes: ["name", "email", "phone"] }
      ]
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    // Check if user owns this booking or is the PG owner
    if (
      booking.userId !== req.user.id &&
      booking.PG.ownerId !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to view this booking",
      });
    }

    res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update booking status
// @route   PUT /api/bookings/:id
// @access  Private
export const updateBooking = async (req, res, next) => {
  try {
    let booking = await Booking.findByPk(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    // Check authorization
    if (
      booking.userId !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this booking",
      });
    }

    await booking.update(req.body);

    res.status(200).json({
      success: true,
      message: "Booking updated successfully",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel booking
// @route   DELETE /api/bookings/:id
// @access  Private
export const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findByPk(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    // Check authorization
    if (
      booking.userId !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to cancel this booking",
      });
    }

    // Update booking status
    booking.status = "cancelled";
    await booking.save();

    // Increase available capacity
    const pg = await PG.findByPk(booking.pgId);
    if (pg) {
      pg.availableCapacity += 1;
      await pg.save();
    }

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get bookings for a PG (for owners)
// @route   GET /api/bookings/pg/:pgId
// @access  Private (Owner/Admin)
export const getPGBookings = async (req, res, next) => {
  try {
    const pg = await PG.findByPk(req.params.pgId);

    if (!pg) {
      return res.status(404).json({
        success: false,
        message: "PG not found",
      });
    }

    // Check if user is the owner
    if (pg.ownerId !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Not authorized to view these bookings",
      });
    }

    const bookings = await Booking.findAll({
      where: { pgId: req.params.pgId },
      include: [{ model: User, attributes: ["name", "email", "phone"] }],
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};
