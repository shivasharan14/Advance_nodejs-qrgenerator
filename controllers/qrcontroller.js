const QRCode = require('qrcode');
const fs = require('fs');
const path = require('path');

exports.generateQR = async (req, res) => {
    try {
        // Expiry वेळ ग्राहकाकडून घेऊ (उदा. "5" म्हणजे ५ मिनिटे)
        const { text, expiryInMinutes } = req.body; 
        if (!text) {
            return res.status(400).json({ success: false, message: "Text is required!" });
        }

        const fileName = `qr_${Date.now()}.png`;
        const filePath = path.join(__dirname, '../uploads', fileName);

        await QRCode.toFile(filePath, text);

        const dataPath = path.join(__dirname, '../data/qrData.json');
        const data = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));

        // Expiry टाइम कॅल्क्युलेट करणे
        const minutes = expiryInMinutes ? parseInt(expiryInMinutes) : 60; // बाय डीफॉल्ट १ तास
        const createdAt = new Date();
        const expiresAt = new Date(createdAt.getTime() + minutes * 60000); // 60000 ms = 1 min

        const newEntry = {
            fileName,
            text,
            createdAt,
            expiresAt
        };

        data.push(newEntry);
        fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));

        res.status(200).json({ 
            success: true, 
            message: "QR Code generated successfully!", 
            fileName,
            expiresAt 
        });
        
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.scanQR = async (req, res) => {
    try {
       
        const { fileName } = req.body; 

        if (!fileName) {
            return res.status(400).json({ success: false, message: "Please provide the fileName!" });
        }

        const dataPath = path.join(__dirname, '../data/qrData.json');
        
       
        const rawData = fs.readFileSync(dataPath, 'utf-8');
        const data = JSON.parse(rawData);

        const qrEntry = data.find(item => item.fileName === fileName);

        if (!qrEntry) {
            return res.status(404).json({ success: false, message: "QR Code not found in database!" });
        }

        
        const now = new Date();
        const expiryTime = new Date(qrEntry.expiresAt);

        if (now > expiryTime) {
            return res.status(403).json({ 
                success: false, 
                message: "This QR Code has expired!" 
            });
        }

        
        res.status(200).json({ 
            success: true, 
            message: "QR Code is valid!", 
            text: qrEntry.text 
        });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.listAllQR = async (req, res) => {
    try {
        const dataPath = path.join(__dirname, '../data/qrData.json');
        const rawData = fs.readFileSync(dataPath, 'utf-8');
        const data = JSON.parse(rawData);

        res.status(200).json({ success: true, count: data.length, data });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};


exports.deleteQR = async (req, res) => {
    try {
        const { fileName } = req.body;
        const dataPath = path.join(__dirname, '../data/qrData.json');
        
        let data = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
        
        // फाईल फिल्टर करून जी फाईल डिलीट करायची आहे ती वगळणे
        const filteredData = data.filter(item => item.fileName !== fileName);

        if (data.length === filteredData.length) {
            return res.status(404).json({ success: false, message: "File not found!" });
        }

        fs.writeFileSync(dataPath, JSON.stringify(filteredData, null, 2));
        
        // प्रत्यक्ष फाईल फोल्डरमधून डिलीट करणे
        const filePath = path.join(__dirname, '../uploads', fileName);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

        res.status(200).json({ success: true, message: "QR deleted successfully!" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};