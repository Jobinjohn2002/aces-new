import { WorkLogDTO, WorkLogAttachmentDTO, PreviousWorkLogEntry } from './WorkLog.dto';
import { validate } from 'class-validator';
import { EmailService } from '../services/email.service';
import { FileStorageService } from '../services/file-storage.service';
import { POWorkLogRepository, POWorkLogAttachmentsRepository } from '../repositories/worklog.repository';
import { UploadedFile } from 'express-fileupload';
import { v4 as uuidv4 } from 'uuid';
import * as fs from 'fs';
import * as path from 'path';

export class WorkLogService {
    private emailService: EmailService;
    private fileStorageService: FileStorageService;
    private poWorkLogRepository: POWorkLogRepository;
    private poWorkLogAttachmentsRepository: POWorkLogAttachmentsRepository;

    constructor(emailService: EmailService, fileStorageService: FileStorageService, poWorkLogRepository: POWorkLogRepository, poWorkLogAttachmentsRepository: POWorkLogAttachmentsRepository) {
        this.emailService = emailService;
        this.fileStorageService = fileStorageService;
        this.poWorkLogRepository = poWorkLogRepository;
        this.poWorkLogAttachmentsRepository = poWorkLogAttachmentsRepository;
    }

    async getWorkLogsByAcesId(acesIdItem: string): Promise<PreviousWorkLogEntry[]> {
        try {
            const workLogs = await this.poWorkLogRepository.getWorkLogsByAcesId(acesIdItem);
            return workLogs.map(workLog => ({
                created_date: workLog.created_date.toISOString(),
                Body: workLog.body,
                Mailto: workLog.mailto,
                Cc: workLog.cc || '',
                Bcc: workLog.bcc || '',
                loggedby: workLog.loggedby,
                attachments: []
            }));
        } catch (error) {
            console.error('Error fetching work logs:', error);
            throw new Error('Failed to fetch work logs');
        }
    }

    async uploadFile(uploadedFile: UploadedFile, acesIdWorkLog: string): Promise<{ fileName: string; filePath: string }> {
        try {
            const strFileName = uploadedFile.name;
            const strFileExtn = path.extname(strFileName);
            const strFileNamewithoutExtn = path.parse(strFileName).name;

            const uploadDir = path.join(__dirname, '../../../WorkLogAttachments', acesIdWorkLog);

            if (!fs.existsSync(uploadDir)) {
                fs.mkdirSync(uploadDir, { recursive: true });
            }

            let finalFileName = strFileName;
            if (fs.existsSync(path.join(uploadDir, finalFileName))) {
                const timeNow = Date.now();
                finalFileName = `${strFileNamewithoutExtn}_${timeNow}${strFileExtn}`;
            }

            const finalFilePath = path.join(uploadDir, finalFileName);

            await uploadedFile.mv(finalFilePath);

            return { fileName: finalFileName, filePath: finalFilePath };
        } catch (error: any) {
            console.error('Error uploading file:', error);
            throw new Error(`Failed to upload file: ${error.message}`);
        }
    }

    async deleteFile(filePath: string): Promise<void> {
        try {
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            } else {
                throw new Error('File not found');
            }
        } catch (error: any) {
            console.error('Error deleting file:', error);
            throw new Error(`Failed to delete file: ${error.message}`);
        }
    }

    async sendWorkLog(workLogData: WorkLogDTO, userId: string): Promise<any> {
        try {
            const toEmails = workLogData.to.split(',').map(email => email.trim());
            const ccEmails = workLogData.cc ? workLogData.cc.split(',').map(email => email.trim()) : [];
            const bccEmails = workLogData.bcc ? workLogData.bcc.split(',').map(email => email.trim()) : [];

            const body = this.formatMailBody(workLogData.body);

            const attachments = workLogData.attachments || [];
            const attachmentPaths = attachments.map(attachment => attachment.filePath);

            const emailResult = await this.emailService.sendEmail({
                from: workLogData.from,
                to: toEmails,
                cc: ccEmails,
                bcc: bccEmails,
                subject: workLogData.subject,
                body: body,
                attachments: attachmentPaths,
            });

            const acesIdItemArray = workLogData.acesIdItem.split('@');

            const poWorkLog = await this.poWorkLogRepository.createWorkLog({
                ACES_ID: acesIdItemArray[0],
                mailfrom: workLogData.from,
                mailto: workLogData.to.replace(/,/g, ''),
                cc: workLogData.cc || '',
                bcc: workLogData.bcc || '',
                subject: workLogData.subject,
                body: body,
                isattached: attachments.length > 0 ? 1 : 0,
                created_by: userId,
            });

            if (attachments.length > 0) {
                const workLogAttachments: WorkLogAttachmentDTO[] = attachments.map(attachment => ({
                    poworklogid: poWorkLog.ID,
                    FileName: attachment.fileName,
                    FilePath: attachment.filePath,
                }));

                await this.poWorkLogAttachmentsRepository.createWorkLogAttachments(workLogAttachments);
            }

            return { emailResult, poWorkLog };
        } catch (error: any) {
            console.error('Error sending work log:', error);
            throw new Error(`Failed to send work log: ${error.message}`);
        }
    }

    private formatMailBody(body: string): string {
        return `<html><head></head><body><table><tr><td>${body.replace(/\n/g, '<br>')}</td></tr></table></body></html>`;
    }

    async getFileStream(filePath: string): Promise<fs.ReadStream> {
        try {
            return fs.createReadStream(filePath);
        } catch (error: any) {
            console.error('Error creating file stream:', error);
            throw new Error(`Failed to create file stream: ${error.message}`);
        }
    }
}