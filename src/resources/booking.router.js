import express from "express";
import BookingController from "./booking.controller.js";

const router = express.Router();

const bookingController = new BookingController();

router.post("/", (req, res,next) => bookingController.createBooking(req, res,next));
router.get("/forecast-data", (req, res,next) => bookingController.getTheForecastStats(req, res,next));
router.get('/options-data', (req, res,next) => bookingController.getSelectOptionData(req, res,next));
router.get('/',(req,res,next) => bookingController.getBookingData(req,res,next));
router.get('/:_id',(req,res,next) => bookingController.getBookingDataById(req,res,next));
router.put('/:_id',(req,res,next) => bookingController.updateBooking(req,res,next));
router.delete('/:_id',(req,res,next) => bookingController.deleteBooking(req,res,next))

export default router;
