import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import console from 'console';

const prisma = new PrismaClient();
const app = express();
app.use(express.json());
app.use(cors({origin: process.env.FRONTEND_ORIGIN, credentials: true}));

type JWTPayload = { uid: number; role: string};

function auth(role?: 'user'|'admin'){ //role can be either user or admin
    return (req: any, res: any, next: any) => {
        const hdr = req.headers.authorization || '';
        const token = hdr.startswith('Bearer ')? hdr.slice(7) : null;
        if(!token) return res.status(401).json({error: 'no token'});
        try {
            const payload = jwt.verify(token, process.env.JWT_SECRET!) as JWTPayload;
            if(role && payload.role !== role && payload.role !== 'admin') {
                return res.status(403).json({error: 'forbidden'});
            }
            req.user = payload;
            next();
        } catch (e: any) {
    if (e.code === 'P2002') {
        res.status(400).json({ error: 'email exists' });
    } else {
        res.status(500).json({ error: 'server error' });
    }
    }};
}

app.get('/health', (_req, res) => res.json({ok: true}));

app.post('/api/auth/register', async (req, res) => {
    const {email, password} = req.body;
    const hash = await bcrypt.hash(password, 12);
    try {
        const usr = await prisma.user.create({data: { email, password: hash}});
        res.json({ok: true, user: {id: usr.id, email:usr.email}});
    } catch (e) {
        res.status(400).json({error: 'email exists'});
    }
});

app.post('/api/auth/login', async (req, res) => {
    const {email, password} = req.body;
    const u = await prisma.user.findUnique({where: {email}});
    if(!u) return res.status(401).json({error: 'Invalid'}); //unique user not found
    const ok = await bcrypt.compare(password, u.password);
    if (!ok) return res.status(401).json({error: 'invalid user'}); //wrong password
    const token = jwt.sign({uid: u.id, role: u.role}, process.env.JWT_SECRET!, {expiresIn: '8h'});
    res.json({token});
});

app.get('/api/secret', auth('user'), (req: any, res)=>{
    res.json({msg: `hi user ${req.user.uid}`})
});

app.listen(process.env.PORT, ()=>{
    console.log(`api on: ${process.env.PORT}`);
})