import { NextResponse } from "next/server";
import ffmpeg from "fluent-ffmpeg";
import fs from "fs";
import path from "path";
import os from "os";
import { promisify } from "util";

const writeFile = promisify(fs.writeFile);
const unlink = promisify(fs.unlink);

export async function POST(req) {
  try {
    const data = await req.formData();
    const file = data.get("file");

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const fileBuffer = Buffer.from(await file.arrayBuffer());

    const fileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const tempDir = os.tmpdir();
    const tempFilePath = path.join(tempDir, fileName);
    const outputFilePath = path.join(tempDir, `compressed_${fileName}`);

    await writeFile(tempFilePath, fileBuffer);

    await new Promise((resolve, reject) => {
      ffmpeg(tempFilePath)
        .output(outputFilePath)
        .videoCodec("libx264")
        .audioCodec("aac")
        .size("480x?")
        .audioBitrate("128k")
        .format("mp4")
        .on("end", resolve)
        .on("error", reject)
        .run();
    });

    if (!fs.existsSync(outputFilePath)) {
      return NextResponse.json({ error: "Compression failed" }, { status: 500 });
    }

    const compressedBuffer = await fs.promises.readFile(outputFilePath);

    await unlink(tempFilePath);
    await unlink(outputFilePath);

    return new NextResponse(compressedBuffer, {
      headers: {
        "Content-Type": "video/mp4",
        "Content-Disposition": `attachment; filename="compressed_${fileName}"`,
      },
    });

    // return new NextResponse(fileBuffer, {
    //   headers: {
    //     "Content-Type": file.type,
    //     "Content-Disposition": `attachment; filename="${file.name}"`,
    //   },
    // });


  } catch (error) {
    console.error("Compression Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}