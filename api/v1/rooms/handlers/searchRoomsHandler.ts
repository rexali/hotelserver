import { RoomService } from "../controllers/room.controller"
import { NextFunction, Request, Response } from "express";
import { getFilteredRooms } from "../helpers/getFilteredRooms";
import { limit } from "../../../../constants/constants";
import Room from "../models/room.model";

export async function searchRoomsHandler(req: Request, res: Response, next: NextFunction) {

    try {
        const { page, ...filters } = req.query as unknown as any;
        const _rooms = await RoomService.searchRoomsByHostel(filters?.hostelId);
        let plainRooms = _rooms?.map(room => room.get({ plain: true }));
        let rooms = getFilteredRooms(filters, plainRooms as any);
        const start = (parseInt(page ?? 1) - 1) * limit;
        const end = start + limit;
        rooms.slice(start, end);
        // get total saved rooms
        const roomCount = await Room.count({ col: "id" });

        if (rooms !== null) {
            // Remember Me" for 15 minutes: res.cookie('rememberme', '1', { maxAge: 900000, httpOnly: true })
            res.cookie("rememberme", filters?.name, { secure: false, path: "/", expires: new Date(Date.now() + 900000), httpOnly: false });

            res.status(200).json({ status: "success", data: { rooms, roomCount }, message: "Hotel created" });
        } else {

            res.status(400).json({ status: "fail", data: null, message: "No hotel created" });
        }

    } catch (error) {
        console.log(error);
        res.status(500).json({ status: "fail", data: null, message: "Error: " + error });
    }

}