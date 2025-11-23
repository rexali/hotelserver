import User from "../../auth/models/user.model";
import { limit } from "../../../../constants/constants";
import Hostel from "../../hostels/models/hostel.model";
import Room from "../../rooms/models/room.model";
import Booking from "../models/booking.model";
import BookingType from "../types/types";


export class BookingService {

    private data: any;

    constructor(data: BookingType) {
        this.data = data;
    };

    async createBooking() {
        try {
            return await Booking.create({
                ...this.data,
            })
        } catch (error) {
            console.warn(error);
        }
    };

   async updateBooking(id:number) {
        try {
            return await Booking.update({...this.data }, { where: { id } })
        } catch (error) {
            console.warn(error);
        }
    };

    static async removeBooking(id: number) {
        try {
            return await Booking.destroy({ where: {id } })
        } catch (error) {
            console.warn(error);
        }
    };

    static async getBookings(page: number = 1) {
        try {
            const offset = (page - 1) * limit;
            return await Booking.findAll({
                offset,
                limit,
                include: [
                    {
                        model: Room,
                        required: false,
                        attributes: ["id", "name", "type", "price", "createdAt"]
                    },

                    {
                        model: User,
                        required: false,
                        attributes: ["id", "role", "username"]
                    }
                ]
            });
        } catch (error) {
            console.warn(error);
        }
    };

    static async getUserBookings(userId: number, page: number = 1) {
        try {
            const offset = (page - 1) * limit
            return await Booking.findAll({
                offset,
                limit,
                where: {
                    UserId: userId
                },
                include: [
                    {
                        model: Room,
                        required: false,
                        attributes: ["id", "name", "type", "price", "createdAt"]
                    },

                    {
                        model: User,
                        required: false,
                        attributes: ["id", "role", "username"]
                    }
                ]
            });
        } catch (error) {
            console.warn(error);
        }
    };

    static async getVendorBookings(userId: number, page: number = 1) {
        try {
            const offset = (page - 1) * limit
            return await Booking.findAll({
                offset,
                limit,
                include: [{
                    model: User,
                    attributes: ["id", "username"],
                    required: false
                },
                {
                    model: Room,
                    required: false,
                    include: [
                        {
                            model: Hostel,
                            required: true,
                            where: {
                                UserId: userId
                            },
                            include: [
                                {
                                    model: User,
                                    attributes: ["id", "username"],

                                }
                            ]
                        },
                    ]

                }
                ]
            });
        } catch (error) {
            console.warn(error);
        }
    };


    static async getBooking(id: number) {
        try {
            return await Booking.findOne({ where: { id } })
        } catch (error) {
            console.warn(error);
        }
    };

    static async cancelBooking(id: number) {
        try {
            return await Booking.update({ status: "canceled" }, { where: { id } })
        } catch (error) {
            console.warn(error);
        }
    };
}
