const mongoose = require("mongoose");
const { defaultAvatars } = require("../data/seedData");

const participantSchema = new mongoose.Schema(
  {
    userId: String,
    name: String,
    paid: { type: Boolean, default: true },
  },
  { _id: false },
);

const splitPlayerSchema = new mongoose.Schema(
  {
    name: String,
    email: String,
    share: Number,
    status: String,
  },
  { _id: false },
);

const venueSchema = new mongoose.Schema({
  id: { type: String, unique: true },
  name: String,
  description: String,
  address: String,
  shortLocation: String,
  sports: [String],
  startingPrice: Number,
  rating: Number,
  reviewsCount: Number,
  status: String,
  ownerId: String,
  image: String,
  amenities: [String],
  operatingHours: String,
  photos: [String],
  adminComments: String,
});

const courtSchema = new mongoose.Schema({
  id: { type: String, unique: true },
  venueId: String,
  name: String,
  sport: String,
  pricePerHour: Number,
  operatingHours: String,
  status: String,
  blockedSlots: [String],
});

const openMatchSchema = new mongoose.Schema(
  {
    id: { type: String, unique: true },
    venueId: String,
    venueName: String,
    courtName: String,
    sport: String,
    date: String,
    timeSlot: String,
    totalCost: Number,
    perPlayerPrice: Number,
    totalSlots: Number,
    filledSlots: Number,
    hostId: String,
    hostName: String,
    hostAvatar: String,
    skillLevel: String,
    description: String,
    participants: [participantSchema],
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

const bookingSchema = new mongoose.Schema({
  id: { type: String, unique: true },
  userId: String,
  userName: String,
  userEmail: String,
  venueId: String,
  venueName: String,
  courtName: String,
  sport: String,
  date: String,
  timeSlot: String,
  totalPrice: Number,
  status: String,
  isSplitPay: Boolean,
  splitPlayers: [splitPlayerSchema],
  createdAt: String,
});

const userSchema = new mongoose.Schema({
  id: { type: String, unique: true },
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: String,
  status: String,
  avatar: String,
  phone: String,
  favoriteSports: [String],
});

const reportSchema = new mongoose.Schema({
  id: { type: String, unique: true },
  type: String,
  userName: String,
  venueName: String,
  status: String,
  createdAt: String,
});

const Venue = mongoose.model("Venue", venueSchema);
const Court = mongoose.model("Court", courtSchema);
const OpenMatch = mongoose.model("OpenMatch", openMatchSchema);
const Booking = mongoose.model("Booking", bookingSchema);
const User = mongoose.model("User", userSchema);
const Report = mongoose.model("Report", reportSchema);

module.exports = {
  Venue,
  Court,
  OpenMatch,
  Booking,
  User,
  Report,
  defaultAvatars,
};
