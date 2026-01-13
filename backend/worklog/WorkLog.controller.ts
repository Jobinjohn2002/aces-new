import { Request, Response } from 'express';
import { WorkLogService } from './WorkLog.service';
import { WorkLogDTO, WorkLogAttachmentDTO } from './WorkLog.dto';
import { validate } from 'class-validator';
import { UploadedFile } from 'express-fileupload';
import { verifyToken } from '../middleware/auth';

const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

export class WorkLogController {
    private workLogService: WorkLogService;

    constructor(workLogService: WorkLogService) {
        this.workLogService = workLogService;
    }

    async getWorkLogs(req: Request, res: Response) {
        try {
            const acesIdItem = req.query.AcesID_Item as string;
            if (!acesIdItem) {
                return res.status(400).json({ message: 'AcesID_Item is required' });
            }

            const workLogs = await this.workLogService.getWorkLogsByAcesId(acesIdItem);
            return res.status(200).json(workLogs);
        } catch (error: any) {
            console.error(error);
            return res.status(500).json({ message: 'Failed to retrieve work logs', error: error.message });
        }
    }

    async uploadFile(req: Request, res: Response) {
        try {
            if (!req.files || Object.keys(req.files).length === 0) {
                return res.status(400).send('No files were uploaded.');
            }

            const acesIdWorkLog = req.body.AcesID_WorkLog;
            if (!acesIdWorkLog) {
                return res.status(400).send('AcesID_WorkLog is required.');
            }

            const uploadedFile = req.files.myImportFile as UploadedFile;

            const result = await this.workLogService.uploadFile(uploadedFile, acesIdWorkLog);
            return res.status(200).json(result);

        } catch (error: any) {
            console.error(error);
            return res.status(500).json({ message: 'File upload failed', error: error.message });
        }
    }

    async deleteFile(req: Request, res: Response) {
        try {
            const filePath = req.query.filePath as string;
            if (!filePath) {
                return res.status(400).json({ message: 'File path is required' });
            }

            await this.workLogService.deleteFile(filePath);
            return res.status(204).send(); // No content
        } catch (error: any) {
            console.error(error);
            return res.status(500).json({ message: 'Failed to delete file', error: error.message });
        }
    }

    async sendWorkLog(req: Request, res: Response) {
        try {
            const workLogData: WorkLogDTO = req.body;

            const errors = await validate(workLogData);
            if (errors.length > 0) {
                return res.status(400).json({ message: 'Validation failed', errors });
            }

            const userId = req.user?.userId;
            if (!userId) {
                return res.status(401).json({ message: 'Unauthorized: User ID not found in token' });
            }

            const result = await this.workLogService.sendWorkLog(workLogData, userId);
            return res.status(200).json({ message: 'Work log sent successfully', data: result });
        } catch (error: any) {
            console.error(error);
            return res.status(500).json({ message: 'Failed to send work log', error: error.message });
        }
    }

    async downloadFile(req: Request, res: Response) {
        try {
            const filePath = req.query.filePath as string;
            const fileName = req.query.fileName as string;

            if (!filePath || !fileName) {
                return res.status(400).json({ message: 'File path and file name are required' });
            }

            const fileStream = await this.workLogService.getFileStream(filePath);

            res.setHeader('Content-Type', `application/${fileName.split('.').pop()}`);
            res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(fileName.replace(/ /g, '_'))}"`);

            fileStream.pipe(res);

            fileStream.on('error', (err: any) => {
                console.error('File stream error:', err);
                res.status(500).send('Error streaming file');
            });
        } catch (error: any) {
            console.error(error);
            return res.status(500).json({ message: 'Failed to download file', error: error.message });
        }
    }
}