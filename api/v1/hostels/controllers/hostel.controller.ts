import { Op } from "sequelize";
import Room from "../../rooms/models/room.model";
import Hostel from "../models/hostel.model";
import { HostelType} from "../types/types";
import User from "../../auth/models/user.model";

export class HostelService {

    id: number;
    data: HostelType;

    constructor(id: number, data: HostelType) {
        this.id = id;
        this.data = data;
    };

    async createHostel() {
        try {
            return await Hostel.create({ ...this.data })
        } catch (error) {
            console.warn(error);
        }
    };

    async updateHostel() {
        try {
            return await Hostel.update({ ...this.data }, { where: { id: this.id } })
        } catch (error) {
            console.warn(error);
        }
    };

    static async removeHostel(id: number) {
        try {
            return await Hostel.destroy({ where: { id: id } })
        } catch (error) {
            console.warn(error);
        }
    };

    static async getHostels(page: number = 1) {
        try {
            const offset = (page - 1) * 10;
            return await Hostel.findAll({
                limit: 10,
                offset,
                include: {
                    model: User,
                    attributes: ["id", "username", "role"]
                },

            });
        } catch (error) {
            console.warn(error);
        }
    };

    static async getHostel(id: number) {
        try {
            return await Hostel.findOne({
                where: { id: id },
                include: [
                    {
                        model: User,
                        attributes: ["id", "username", "role"]
                    },
                    {
                        model: Room,
                    }
                ],
            })
        } catch (error) {
            console.warn(error);
        }
    };

    static async getHostelRooms(id: number, page: number = 1) {
        try {
            const offset = (page - 1) * 10;
            return await Hostel.findAll({
                limit: 10,
                offset,
                where: { id: id },
                include: [
                    {
                        model: User,
                        attributes: ["id", "username", "role"]
                    },
                    {
                        model: Room,
                    }
                ],

            })
        } catch (error) {
            console.warn(error);
        }
    };

    static async getHotelsByState(state: string) {
        try {
            return await Hostel.findAll({
                attributes: ["id", "name"],
                where: {
                    state: { [Op.iLike]: '%' + state }
                }
            })
        } catch (error) {
            console.warn(error);
        }
    };

}
