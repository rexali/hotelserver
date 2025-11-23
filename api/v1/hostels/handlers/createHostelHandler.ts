import { HostelService } from "../controllers/hostel.controller"
import { NextFunction, Request, Response } from "express";
import { uploadFiles } from "../../../../utils/uploadFile";
import multer from "multer";
import { filterFilesByName } from "../utils/filterFilesByName";


export function createHostelHandler(req: Request, res: Response, next: NextFunction) {
    uploadFiles()(req, res, async function (err) {
        if (err instanceof multer.MulterError) {
            // A Multer error occurred when uploading.
            throw new Error(err.message)
        } else if (err) {
            // An unknown error occurred when uploading.
            throw new Error(err)
        };
        // Everything went fine, send the file name and other fields to database
        try {
            let photo, document;

            if (req.files?.length) {  // loop thru the file and add
                // const data = req.body as HotelType;
                if (filterFilesByName(req.files, 'photo').length) {
                    photo = filterFilesByName(req.files, 'photo')[0];
                } else {
                    photo = '';
                }
                if (filterFilesByName(req.files, 'document').length) {
                    document = filterFilesByName(req.files, 'document')[0];
                } else {
                    document = ''
                }

            } else {
                console.log('No file(s)');
            }

            const data = {
                ...req.body,
                photo: photo,
                document: document
            }

            const hotelService = new HostelService(data?.id, data);
            const hotel = await hotelService.createHostel();
            if (hotel !== null) {
                res.status(201).json({ status: "success", data: { hotel }, message: "Hotel created" })
            } else {
                res.status(400).json({ status: "fail", data: null, message: "No hotel created" })
            }


        } catch (error) {
            res.status(500).json({ status: "fail", data: null, message: "Error: " + error })
        }
    })
}