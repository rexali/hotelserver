import { NextFunction, Request, Response } from "express";
import { HostelService } from "../../hostels/controllers/hostel.controller";


export async function getHotelsByStateHandler(req: Request, res: Response, next: NextFunction) {
    try {
        const {state} = req.params as unknown as any;

        let hostels = await HostelService.getHotelsByState(state);

        if (hostels!== null) {
            // Remember Me" for 15 minutes: res.cookie('rememberme', '1', { maxAge: 900000, httpOnly: true })
            res.cookie("rememberme", state, { secure: false, path: "/", expires: new Date(Date.now() + 900000), httpOnly: false });

            res.status(200).json({ status: "success", data: { hostels }, message: "Hotel found" });
        } else {

            res.status(400).json({ status: "fail", data: null, message: "No hotel found" });
        }
    } catch (error) {

        res.status(500).json({ status: "fail", data: null, message: "Error: " + error });
    }

}