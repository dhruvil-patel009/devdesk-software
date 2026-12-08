
const sharp = require("sharp");
const fs = require("node:fs/promises");
const path = require("node:path");

async function generateIcons() {

    const icoModule = await import("png-to-ico");

    const pngToIco = icoModule.default;

    const directory = path.join(
        __dirname,
        "../assets/icons"
    );

    const source = path.join(
        directory,
        "icon.svg"
    );

    const sizes = [
        16,
        24,
        32,
        48,
        64,
        128,
        256
    ];

    await sharp(source)
        .resize(512, 512)
        .png()
        .toFile(
            path.join(directory, "icon.png")
        );

    await sharp(source)
        .resize(32, 32)
        .png()
        .toFile(
            path.join(directory, "tray.png")
        );

    const buffers = await Promise.all(
        sizes.map(size =>
            sharp(source)
                .resize(size, size)
                .png()
                .toBuffer()
        )
    );

    const ico = await pngToIco(buffers);

    await fs.writeFile(
        path.join(directory, "icon.ico"),
        ico
    );

    console.log(
        "DevDesk icons generated successfully"
    );
}

generateIcons().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
