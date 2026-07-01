const express = require('express')

const app = express()

const qrRoutes= require('./routes/qrroute')

app.use(express.json());

app.use('/qr',qrRoutes);


app.listen(3000,()=>{
    console.log('Server is running on http://localhost:3000');
})