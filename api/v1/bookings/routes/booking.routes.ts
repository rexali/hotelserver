import express from "express";
import { createBookingHandler } from "../handlers/createBookingHandler";
import { updateBookingHandler } from "../handlers/updateBookingHandler";
import { cancelBookingHandler } from "../handlers/cancelBookingHandler";
import { getBookingsHandler } from "../handlers/getBookingsHandler";
import { getUserBookingsHandler } from "../handlers/getUserBookingsHandler";
// import { getBookingHandler } from "../handlers/getBookingHandler";

const bookingRouter = express.Router();

bookingRouter.post("/", createBookingHandler);
bookingRouter.patch("/:id",updateBookingHandler);
bookingRouter.put("/:id",cancelBookingHandler);
bookingRouter.get("/:id",getUserBookingsHandler);
bookingRouter.get("/",getBookingsHandler);
// bookingRouter.get("/:id",getBookingHandler);


export default bookingRouter;