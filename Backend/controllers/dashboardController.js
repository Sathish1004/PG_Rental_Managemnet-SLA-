import { Op } from "sequelize";
import { User, PG, Booking, Review } from "../models/index.js";

// @desc    Get user dashboard statistics
// @route   GET /api/dashboard/user
// @access  Private
export const getUserDashboard = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Get user's bookings
    const bookings = await Booking.findAll({
      where: { userId },
      include: [{ model: PG, attributes: ["title", "address", "city", "price", "images"] }],
      order: [['createdAt', 'DESC']],
      limit: 10
    });

    // Get user's reviews
    const reviews = await Review.findAll({
      where: { userId },
      include: [{ model: PG, attributes: ["title"] }],
      order: [['createdAt', 'DESC']],
      limit: 10
    });

    // Get booking statistics
    const totalBookings = await Booking.count({ where: { userId } });
    const pendingBookings = await Booking.count({ where: { userId, status: "pending" } });
    const confirmedBookings = await Booking.count({ where: { userId, status: "confirmed" } });
    const completedBookings = await Booking.count({ where: { userId, status: "completed" } });

    // Get total amount spent
    const paidBookings = await Booking.findAll({
      where: { userId, paymentStatus: "paid" }
    });
    const totalSpent = paidBookings.reduce((sum, booking) => sum + parseFloat(booking.totalAmount), 0);

    res.status(200).json({
      success: true,
      data: {
        bookings,
        reviews,
        stats: {
          totalBookings,
          activeBookings: pendingBookings + confirmedBookings,
          completedBookings: completedBookings,
          totalReviews: reviews.length,
          totalSpent,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get admin dashboard statistics
// @route   GET /api/dashboard/admin
// @access  Private (Admin)
export const getAdminDashboard = async (req, res, next) => {
  try {
    // Total counts
    const totalPGs = await PG.count();
    const totalUsers = await User.count({ where: { role: { [Op.ne]: "admin" } } });
    const totalBookings = await Booking.count();
    const totalReviews = await Review.count();

    // Active PGs
    const activePGs = await PG.count({ where: { isActive: true } });

    // Booking statistics
    const pendingBookings = await Booking.count({ where: { status: "pending" } });
    const confirmedBookings = await Booking.count({ where: { status: "confirmed" } });
    const completedBookings = await Booking.count({ where: { status: "completed" } });

    // Revenue calculation
    const paidBookings = await Booking.findAll({ where: { paymentStatus: "paid" } });
    const totalRevenue = paidBookings.reduce((sum, booking) => sum + parseFloat(booking.totalAmount), 0);

    // Recent bookings
    const recentBookings = await Booking.findAll({
      include: [
        { model: User, attributes: ["name", "email"] },
        { model: PG, attributes: ["title", "address", "city", "price"] }
      ],
      order: [['createdAt', 'DESC']],
      limit: 10
    });

    // Recent PGs
    const recentPGs = await PG.findAll({
      include: [{ model: User, as: 'owner', attributes: ["name", "email"] }],
      order: [['createdAt', 'DESC']],
      limit: 10
    });

    // Top rated PGs
    const topRatedPGs = await PG.findAll({
      where: { ratingCount: { [Op.gt]: 0 } },
      order: [['averageRating', 'DESC']],
      limit: 5,
      attributes: ["id", "title", "address", "city", "averageRating", "ratingCount", "images"]
    });

    // User statistics
    const userStats = {
      regular: await User.count({ where: { role: "user" } }),
      owners: await User.count({ where: { role: "owner" } }),
      admins: await User.count({ where: { role: "admin" } }),
    };

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalPGs,
          activePGs,
          totalUsers,
          totalBookings,
          pendingBookings,
          confirmedBookings,
          completedBookings,
          totalReviews,
          totalRevenue,
        },
        userStats,
        recentBookings,
        recentPGs,
        topRatedPGs,
      },
    });
  } catch (error) {
    next(error);
  }
};
