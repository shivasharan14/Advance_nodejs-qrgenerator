const inquirer = require('inquirer');
const QRCode = require('qrcode');
const fs = require('fs');
const Jimp = require('jimp-compact');
const qrCodeReader = require('qrcode-reader');
const path = require('path');

async function main() {
    const { action } = await inquirer.prompt([
        {
            type: 'list',
            name: 'action',
            message: 'What would you like to do?',
            choices: ['Generate QR', 'Scan QR']
        }
    ]);

    if (action === 'Generate QR') {
        await generateQR();
    } else {
        await scanQR();
    }
}

async function generateQR() {
    const answers = await inquirer.prompt([
        { type: 'input', name: 'url', message: 'Enter URL or Text:' },
        { type: 'list', name: 'expiry', message: 'Select expiry:', choices: ['5m', '1h', '1d'] }
    ]);

    const fileName = `qr_${Date.now()}.png`;
    const filePath = path.join(__dirname, 'uploads', fileName);
    
    await QRCode.toFile(filePath, answers.url);
    
    let fileData = fs.existsSync('data.json') ? JSON.parse(fs.readFileSync('data.json', 'utf-8')) : [];
    fileData.push({ fileName, text: answers.url, createdAt: new Date(), expiry: answers.expiry });
    fs.writeFileSync('data.json', JSON.stringify(fileData, null, 2));

    console.log(`✅ Success! QR Code saved as ${fileName}`);
}

async function scanQR() {
    const files = fs.readdirSync('./uploads');
    
    const { fileName } = await inquirer.prompt([
        { type: 'list', name: 'fileName', message: 'Select file:', choices: files }
    ]);

    const filePath = path.join(__dirname, 'uploads', fileName);

    try {
       
        const image = await Jimp.read(filePath);
        
        const qr = new qrCodeReader();
        qr.callback = (err, value) => {
            if (err) return console.error("❌ Error: Could not decode!");
            console.log("\n✅ Decoded Content:", value.result);
        };
        qr.decode(image.bitmap);
        
    } catch (e) {
        console.error("❌ Error: Could not read image!", e.message);
    }
}

main();