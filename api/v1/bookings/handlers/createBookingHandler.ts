import { BookingService } from "../controllers/booking.controller"
import { NextFunction, Request, Response } from "express";

export async function createBookingHandler(req: Request, res: Response, next: NextFunction) {
    try {

        const data = req.body;
        
        const bookingService = new BookingService({ ...data });

        const booking = await bookingService.createBooking();

        if (booking !== null) {

            res.status(200).json({ status: "success", data: { booking }, message: "Booking created" });

        } else {
            res.status(400).json({ status: "fail", data: null, message: "Booking not created" })
        }

    } catch (error: any) {
        console.log(error);
        res.status(500).json({ status: "fail", data: null, message: "Error: " + error.message })
    }

}