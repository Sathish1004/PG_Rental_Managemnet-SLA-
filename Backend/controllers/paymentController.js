import { Payment, PG, Booking } from "../models/index.js";

// @desc    Create a payment record
// @route   POST /api/payments
// @access  Private
export const createPayment = async (req, res, next) => {
  try {
    const { amount, method, bookingId, pgId, notes, meta } = req.body;

    if (!amount || !method) {
      return res.status(400).json({ success: false, message: "amount and method are required" });
    }

    const payment = await Payment.create({
      userId: req.user.id,
      amount,
      method,
      bookingId: bookingId || null,
      pgId: pgId || null,
      notes,
      meta,
      status: "success",
    });

    const populatedPayment = await Payment.findByPk(payment.id, {
      include: [{ model: PG, as: 'PG', attributes: ["title", "address", "city"] }]
    });

    res.status(201).json({ success: true, data: populatedPayment });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user's payments
// @route   GET /api/payments/my
// @access  Private
export const getMyPayments = async (req, res, next) => {
  try {
    const payments = await Payment.findAll({
      where: { userId: req.user.id },
      include: [
        { model: Booking, attributes: ["totalAmount", "status"] },
        { model: PG, as: 'PG', attributes: ["title", "address", "city"] }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.status(200).json({ success: true, count: payments.length, data: payments });
  } catch (error) {
    next(error);
  }
};
