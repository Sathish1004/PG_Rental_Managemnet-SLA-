import User from "./User.js";
import PG from "./PG.js";
import Booking from "./Booking.js";
import Review from "./Review.js";
import Payment from "./Payment.js";

// User - PG (Owner)
User.hasMany(PG, { foreignKey: "ownerId", as: "ownedPGs" });
PG.belongsTo(User, { foreignKey: "ownerId", as: "owner" });

// User - Booking
User.hasMany(Booking, { foreignKey: "userId" });
Booking.belongsTo(User, { foreignKey: "userId" });

// PG - Booking
PG.hasMany(Booking, { foreignKey: "pgId" });
Booking.belongsTo(PG, { foreignKey: "pgId" });

// User - Review
User.hasMany(Review, { foreignKey: "userId" });
Review.belongsTo(User, { foreignKey: "userId" });

// PG - Review
PG.hasMany(Review, { foreignKey: "pgId" });
Review.belongsTo(PG, { foreignKey: "pgId" });

// User - Payment
User.hasMany(Payment, { foreignKey: "userId" });
Payment.belongsTo(User, { foreignKey: "userId" });

// PG - Payment
PG.hasMany(Payment, { foreignKey: "pgId" });
Payment.belongsTo(PG, { foreignKey: "pgId" });

// Booking - Payment
Booking.hasOne(Payment, { foreignKey: "bookingId" });
Payment.belongsTo(Booking, { foreignKey: "bookingId" });

export { User, PG, Booking, Review, Payment };
