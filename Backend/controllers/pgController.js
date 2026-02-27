import { Op } from "sequelize";
import { PG, User, Review } from "../models/index.js";

// @desc    Get all PGs with filters
// @route   GET /api/pgs
// @access  Public
export const getAllPGs = async (req, res, next) => {
  try {
    const { gender, area, minPrice, maxPrice, search, sort } = req.query;

    // Build query conditions
    let where = { isActive: true };

    if (gender && gender !== "all") {
      where.gender = gender;
    }

    if (area) {
      where.area = { [Op.like]: `%${area}%` };
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price[Op.gte] = Number(minPrice);
      if (maxPrice) where.price[Op.lte] = Number(maxPrice);
    }

    if (search) {
      where[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } },
        { area: { [Op.like]: `%${search}%` } },
      ];
    }

    // Sort order
    let order = [['createdAt', 'DESC']];
    if (sort === "price-low") {
      order = [['price', 'ASC']];
    } else if (sort === "price-high") {
      order = [['price', 'DESC']];
    } else if (sort === "rating") {
      order = [['averageRating', 'DESC']];
    }

    const pgs = await PG.findAll({
      where,
      order,
      include: [
        {
          model: User,
          as: "owner",
          attributes: ["id", "name", "email", "phone"]
        }
      ]
    });

    res.status(200).json({
      success: true,
      count: pgs.length,
      data: pgs,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single PG by ID
// @route   GET /api/pgs/:id
// @access  Public
export const getPGById = async (req, res, next) => {
  try {
    const pg = await PG.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: "owner",
          attributes: ["id", "name", "email", "phone"]
        }
      ]
    });

    if (!pg) {
      return res.status(404).json({
        success: false,
        message: "PG not found",
      });
    }

    res.status(200).json({
      success: true,
      data: pg,
    });
  } catch (error) {
    next(error);
  }
};

// Helper function to flatten PG data from frontend
const flattenPGData = (body, userId = null) => {
  const { location, capacity, contactInfo, rating, ...rest } = body;
  const flatData = {
    ...rest,
    address: location?.address,
    city: location?.city,
    area: location?.area,
    pincode: location?.pincode,
    totalCapacity: capacity?.total,
    availableCapacity: capacity?.available !== undefined ? capacity.available : capacity?.total,
    contactPhone: contactInfo?.phone,
    contactEmail: contactInfo?.email,
    averageRating: rating?.average,
    ratingCount: rating?.count,
  };
  if (userId) flatData.ownerId = userId;
  return flatData;
};

// @desc    Create new PG
// @route   POST /api/pgs
// @access  Private (Owner/Admin)
export const createPG = async (req, res, next) => {
  try {
    const flatData = flattenPGData(req.body, req.user.id);
    const pg = await PG.create(flatData);

    res.status(201).json({
      success: true,
      message: "PG created successfully",
      data: pg,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update PG
// @route   PUT /api/pgs/:id
// @access  Private (Owner/Admin)
export const updatePG = async (req, res, next) => {
  try {
    let pg = await PG.findByPk(req.params.id);

    if (!pg) {
      return res.status(404).json({
        success: false,
        message: "PG not found",
      });
    }

    // Check ownership
    if (pg.ownerId !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this PG",
      });
    }

    const flatData = flattenPGData(req.body);
    await pg.update(flatData);

    res.status(200).json({
      success: true,
      message: "PG updated successfully",
      data: pg,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete PG
// @route   DELETE /api/pgs/:id
// @access  Private (Owner/Admin)
export const deletePG = async (req, res, next) => {
  try {
    const pg = await PG.findByPk(req.params.id);

    if (!pg) {
      return res.status(404).json({
        success: false,
        message: "PG not found",
      });
    }

    // Check ownership
    if (pg.ownerId !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this PG",
      });
    }

    await pg.destroy();

    res.status(200).json({
      success: true,
      message: "PG deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get PGs by owner
// @route   GET /api/pgs/owner/me
// @access  Private
export const getMyPGs = async (req, res, next) => {
  try {
    const pgs = await PG.findAll({ where: { ownerId: req.user.id } });

    res.status(200).json({
      success: true,
      count: pgs.length,
      data: pgs,
    });
  } catch (error) {
    next(error);
  }
};
