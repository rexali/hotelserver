import { RoomService } from "../controllers/room.controller"
import { NextFunction, Request, Response } from "express";


export async function getRoomHandler(req: Request, res: Response, next: NextFunction) {
    try {
        const { id } = req.params as unknown as { id: number };
        const result = await RoomService.getRoom(id) as any;
        const plainRoom = result.get({ plain: true });
        const rating = plainRoom.Reviews
        .map((rv:any)=> rv?.rating)
        .reduce((prev: any, cur: any) => prev + cur, 0) / (plainRoom?.Reviews?.length ?? 0)
        const room ={...plainRoom, rating};
                
        if (room !== null) {
            res.status(200).json({ status: "success", data: {room}, message: "Room found" })
        } else {
            res.status(404).json({ status: "fail", data: null, message: "No room found" })
        }
    } catch (error: any) {
        res.status(500).json({ status: "fail", data: null, message: "Error: " + error.message })
    }
}