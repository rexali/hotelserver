import { col, fn, Op, where } from "sequelize";
import Room from "../models/room.model";
import { RoomType } from "../types/types";
import { limit } from "../../../../constants/constants";
import Hostel from "../../hostels/models/hostel.model";
import Review from "../../reviews/model/review.model";
import User from "../../auth/models/user.model";
import Booking from "../../bookings/models/booking.model";

export class RoomService {

    data: RoomType;

    constructor(data: RoomType) {
        this.data = data;
    };

    async createRoom() {
        try {
            return await Room.create({ ...this.data })
        } catch (error) {
            console.warn(error);
        }
    };

    async editRoom() {
        try {
            return await Room.update({ ...this.data }, { where: { id: this.data.id } })
        } catch (error) {
            console.warn(error);
        }
    };

    static async removeRoom(id: number) {
        try {
            return await Room.destroy({ where: { id: id } })
        } catch (error) {
            console.warn(error);
        }
    };

    static async getRooms(page: number = 1) {
        try {
            const offset = (page - 1) * limit;

            let rooms = await Room.findAll({
                limit,
                offset,
                include: [
                    {
                        model: Review,
                        required: false,
                        include: [
                            {
                                model: User,
                                attributes: ["id", "username", "role"],
                                required: false
                            }
                        ]
                    },
                    {
                        model: Hostel,
                        required: false
                    }
                ],
                // raw:true
            });

            return rooms;
        } catch (error) {
            console.warn(error);
        }
    };

    static async getAllRooms() {
        try {

            let rooms = await Room.findAll({
                include: [
                    {
                        model: Review,
                        include: [
                            {
                                model: User,
                                attributes: ["id", "username", "role"]
                            }
                        ]
                    },
                    {
                        model: Hostel,
                    }
                ],
                // raw:true
            });

            return rooms;
        } catch (error) {
            console.warn(error);
        }
    };

    static async getVendorRooms(userId: number, page: number = 1) {
        try {
            const offset = (page - 1) * limit
            return await Room.findAll({
                limit,
                offset,
                include: {
                    model: Hostel,
                    required: false,
                    where: {
                        UserId: userId
                    }
                }

            });
        } catch (error) {
            console.warn(error);
        }
    };

    static async getAvailableRooms(page: number = 1) {
        try {
            const offset = (page - 1) * limit
            return await Room.findOne({
                limit,
                offset,
                where: {
                    availability: true
                }
            });
        } catch (error) {
            console.warn(error);
        }
    };

    static async getRoom(id: number) {
        try {
            return await Room.findOne({
                where: { id: id },
                include: [
                    {
                        model: Review,
                        required: false,
                        include: [
                            {
                                model: User,
                                attributes: ["id", "username", "role"]
                            }
                        ],
                    },
                    {
                        model: Hostel,
                        required: false
                    }
                ],
            })
        } catch (error) {
            console.warn(error);
        }
    };

    static async searchHotelRooms(id: string) {
        try {
            let rooms = await Hostel.findAll({
                where: {
                    id: parseInt(id)
                },
                include: [
                    {
                        model: Room,
                        required: false,
                        include: [
                            {
                                model: Review,
                                required: false,
                            },
                            {
                                model: Booking,
                                required: false
                            }

                        ]

                    },

                ],
            });

            return rooms;
        } catch (error) {
            console.warn(error);
        }
    };

    static async searchRoomsByHostel(hostelId: string) {
        try {
            let rooms = await Room.findAll({
                include: [
                    {
                        model: Hostel,
                        required: true,
                        where: { 
                            id: parseInt(hostelId)
                        }
                    },
                    {
                        model: Review,
                        required: false,
                    },
                    {
                        model: Booking,
                        required: false
                    }
                ],
            });

            return rooms;
        } catch (error) {
            console.warn(error);
        }
    };


    static async searchedRooms(filters: { checkOut?: string, checkIn?: string, location?: string }, page: number) {
        try {
            const offset = (page - 1) * limit
            let rooms = await Room.findAll({
                limit,
                offset,
                include: [
                    {
                        model: Review,
                        include: [
                            {
                                model: User,
                                attributes: ["id", "username", "role"]
                            }
                        ],
                        required: false
                    },
                    {
                        model: Booking,
                        // where: {
                        //     [Op.or]: [
                        //         {
                        //             checkIn: { [Op.gte]: new Date(filters?.checkOut || '') }
                        //         },
                        //         {
                        //             checkOut: { [Op.lte]: new Date(filters?.checkIn || '') }
                        //         }
                        //     ]
                        // },
                        required: false
                    },

                    {
                        model: Hostel,
                        required: false
                    }
                ],
            });
            return rooms;
        } catch (error) {
            console.warn(error);
        }
    };


    static async searchedRooms2(filters: { checkOut?: string, checkIn?: string, location?: string, hostelId?: number }, page: number) {
        try {
            const offset = (page - 1) * limit
            let rooms = await Room.findAll({
                limit,
                offset,
                include: [
                    {
                        model: Hostel,
                        where: {
                            state: filters.location,
                            id: filters.hostelId
                        },
                        required: false
                    },
                    {
                        model: Review,
                        include: [
                            {
                                model: User,
                                attributes: ["id", "username", "role"]
                            }
                        ],
                        required: false
                    },
                    {
                        model: Booking,
                        where: {
                            [Op.or]: [
                                {
                                    checkIn: { [Op.gte]: new Date(filters?.checkOut || '') }
                                },
                                {
                                    checkOut: { [Op.lte]: new Date(filters?.checkIn || '') }
                                }
                            ]
                        },
                        required: false
                    },


                ],
                where: {
                    [Op.or]: [
                        { '$Booking.id$': null },
                        {
                            [Op.and]: [
                                { '$Booking.checkIn$': { [Op.gte]: filters.checkOut } },
                                { '$Booking.checkOut$': { [Op.lte]: filters.checkIn } }
                            ]
                        }
                    ]
                },
            });

            return rooms;
        } catch (error) {
            console.warn(error);
        }
    };
}
