const express = require("express");
const {
    createCoupon,
    getAllCoupons,
    getCouponById,
    updateCoupon,
    deleteCoupon
} = require("../controllers/coupon.controller");
const protect = require("../middlewares/auth.middleware");

const router = express.Router();

router.post("/", protect, createCoupon);
router.get("/", protect, getAllCoupons);
router.get("/:id", protect, getCouponById);
router.patch("/:id", protect, updateCoupon);
router.delete("/:id", protect, deleteCoupon);

module.exports = router;
