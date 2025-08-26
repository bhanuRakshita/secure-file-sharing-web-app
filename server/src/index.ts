import 'dotenv/config';
import express = require('express');
import cors = require('cors');


const app = express();
app.use(express.json());
app.use(cors({origin: process.env.FRONTEND_ORIGIN, credentials: true}));

app.get('/health', (_req, res) => res.json({ok: true}));

app.listen(process.env.PORT, ()=>{
    console.log(`api on: ${process.env.PORT}`);
})