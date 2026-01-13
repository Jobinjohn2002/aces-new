import { IsNotEmpty, IsEmail, IsString, IsOptional, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class WorkLogDTO {
    @IsNotEmpty()
    @IsEmail()
    from: string;

    @IsNotEmpty()
    @IsString()
    to: string;

    @IsOptional()
    @IsString()
    cc?: string;

    @IsOptional()
    @IsString()
    bcc?: string;

    @IsNotEmpty()
    @IsString()
    subject: string;

    @IsNotEmpty()
    @IsString()
    body: string;

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => WorkLogAttachmentDTO)
    attachments?: WorkLogAttachmentDTO[];

    @IsNotEmpty()
    @IsString()
    acesIdItem: string;
}

export class WorkLogAttachmentDTO {
    @IsNotEmpty()
    @IsString()
    FileName: string;

    @IsNotEmpty()
    @IsString()
    FilePath: string;
}

export interface PreviousWorkLogEntry {
    created_date: string;
    Body: string;
    Mailto: string;
    Cc: string;
    Bcc: string;
    loggedby: string;
    attachments: any[];
}