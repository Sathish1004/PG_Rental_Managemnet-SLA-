import { Review, PG, User } from "../models/index.js";

// @desc    Create new review
// @route   POST /api/reviews
// @access  Private
export const createReview = async (req, res, next) => {
  try {
    const { pgId, rating, comment, images } = req.body;

    // Check if PG exists
    const pgData = await PG.findByPk(pgId);

    if (!pgData) {
      return res.status(404).json({
        success: false,
        message: "PG not found",
      });
    }

    // Check if user already reviewed this PG
    const existingReview = await Review.findOne({
      where: {
        userId: req.user.id,
        pgId,
      }
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: "You have already reviewed this PG",
      });
    }

    // Create review
    const review = await Review.create({
      userId: req.user.id,
      pgId,
      rating,
      comment,
      images: images || [],
    });

    // Update PG rating
    await updatePGRating(pgId);

    // Fetch populated review
    const populatedReview = await Review.findByPk(review.id, {
      include: [{ model: User, attributes: ["name", "profileImage"] }]
    });

    res.status(201).json({
      success: true,
      message: "Review created successfully",
      data: populatedReview,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reviews for a PG
// @route   GET /api/reviews/pg/:pgId
// @access  Public
export const getPGReviews = async (req, res, next) => {
  try {
    const reviews = await Review.findAll({
      where: { pgId: req.params.pgId },
      include: [{ model: User, attributes: ["name", "profileImage"] }],
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update review
// @route   PUT /api/reviews/:id
// @access  Private
export const updateReview = async (req, res, next) => {
  try {
    let review = await Review.findByPk(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    // Check if user owns this review
    if (review.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this review",
      });
    }

    await review.update(req.body);

    // Update PG rating
    await updatePGRating(review.pgId);

    res.status(200).json({
      success: true,
      message: "Review updated successfully",
      data: review,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete review
// @route   DELETE /api/reviews/:id
// @access  Private
export const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findByPk(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    // Check if user owns this review or is admin
    if (review.userId !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this review",
      });
    }

    const pgId = review.pgId;
    await review.destroy();

    // Update PG rating
    await updatePGRating(pgId);

    res.status(200).json({
      success: true,
      message: "Review deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Helper function to update PG rating
const updatePGRating = async (pgId) => {
  const reviews = await Review.findAll({ where: { pgId } });

  if (reviews.length === 0) {
    await PG.update({
      averageRating: 0,
      ratingCount: 0,
    }, { where: { id: pgId } });
  } else {
    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
    const averageRating = totalRating / reviews.length;

    await PG.update({
      averageRating: parseFloat(averageRating.toFixed(1)),
      ratingCount: reviews.length,
    }, { where: { id: pgId } });
  }
};
