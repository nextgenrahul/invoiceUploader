import { NextRequest, NextResponse } from "next/server";
import { validateInvoice } from "@/app/validation/invoiceSchema";
import { nanoid } from "nanoid";
import fs from "fs";
import path from "path";
import Database from "@/app/lib/database";
import { RowDataPacket } from "mysql2";


interface Invoice extends RowDataPacket {
    invoice_id: string;
    client_id: string;
    uploaded_by: string;
    upload_time: string;
    file_path: string;
}


export async function POST(req: Request) {
    try {
        const form = await req.formData();

        const validationResult = await validateInvoice(form);
        if (!validationResult.success || !validationResult.data) {
            return NextResponse.json(
                { status: "error", message: validationResult.message },
                { status: 400 }
            );
        }

        const validated = validationResult.data;

        const file = form.get("file") as File | null;
        if (!file) {
            return NextResponse.json(
                { status: "error", message: "File is required" },
                { status: 400 }
            );
        }

        const fileBuffer = Buffer.from(await file.arrayBuffer());
        const uploadDir = path.join(process.cwd(), "uploads");

        if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

        const filename = `${nanoid(8)}-${file.name}`;
        const filePath = path.join(uploadDir, filename);

        fs.writeFileSync(filePath, fileBuffer);

        const invoice_id = nanoid(12);

        const db = Database.getInstance().getConnection();
        await db.execute(
            `INSERT INTO invoices (invoice_id, client_id, uploaded_by, upload_time, file_path)
       VALUES (?, ?, ?, ?, ?)`,
            [invoice_id, validated.client_id, validated.uploaded_by, new Date(), filePath]
        );

        return NextResponse.json({
            status: "success",
            invoice_id,
            file_path: filePath,
            message: "Invoice uploaded successfully",
        });
    } catch (error: unknown) {
        let message = "Upload failed";
        if (error instanceof Error) message = error.message;

        return NextResponse.json({ status: "error", message }, { status: 500 });
    }
}



export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);

        const page = parseInt(searchParams.get("page") || "1");
        const client = searchParams.get("client") || "";
        const uploader = searchParams.get("uploader") || "";
        const pageSize = 8;

        const db = Database.getInstance().getConnection();

        const whereClauses: string[] = [];
        const params: (string | number)[] = [];

        if (client) {
            whereClauses.push("client_id LIKE ?");
            params.push(`%${client}%`);
        }

        if (uploader) {
            whereClauses.push("uploaded_by LIKE ?");
            params.push(`%${uploader}%`);
        }

        const whereQuery = whereClauses.length > 0 ? "WHERE " + whereClauses.join(" AND ") : "";

        const [countRows] = await db.execute<RowDataPacket[]>(
            `SELECT COUNT(*) as total FROM invoices ${whereQuery}`,
            params
        );

        const total = countRows[0]?.total || 0;
        const totalPages = Math.ceil(total / pageSize);
        const offset = (page - 1) * pageSize;

        const query = `SELECT * FROM invoices ${whereQuery} ORDER BY upload_time DESC LIMIT ${pageSize} OFFSET ${offset}`;
        const [rows] = await db.execute<Invoice[]>(query, params);


        return NextResponse.json({
            invoices: rows,
            totalPages,
        });
    } catch (error: unknown) {
        let message = "Failed to fetch invoices";
        if (error instanceof Error) message = error.message;
        return NextResponse.json({ status: "error", message }, { status: 500 });
    }
}