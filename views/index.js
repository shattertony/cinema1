const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');


const app = express();
app.use(cors()); 
app.use(express.json()); 

// 修正：請務必輸入正確的資料庫密碼
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',           
    password: '528591abc', // <--- 密碼
    database: 'cinema_system',
    waitForConnections: true,
    connectionLimit: 10
});

// --- API 1：取得所有電影 (這是首頁動起來的關鍵) ---
app.get('/api/movies', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM movies');
        res.json(rows);
    } catch (error) {
        console.error('電影查詢失敗:', error);
        res.status(500).json({ error: '連線資料庫失敗' });
    }
});

// --- API 2：取得特定電影的場次清單 ---
app.get('/api/sessions/:movieId', async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT id, start_time AS session_time, price, "一般廳" AS hall_name FROM showtimes WHERE movie_id = ? ORDER BY start_time', 
            [req.params.movieId]
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: '場次查詢失敗' });
    }
});

// --- API 3：取得特定場次的座位圖 ---
app.get('/api/seats/:sessionId', async (req, res) => {
    try {
        const sessionId = req.params.sessionId;
        console.log(`收到座位查詢請求，場次 ID: ${sessionId}`);
        const [rows] = await pool.query(
            'SELECT id, row_name, col_num, is_booked FROM seats WHERE showtime_id = ? ORDER BY row_name, col_num', 
            [sessionId]
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: '座位查詢失敗' });
    }
});

// --- API 4：執行訂票 ---
app.post('/api/book', async (req, res) => {
    const { seatIds } = req.body;
    if (!seatIds || seatIds.length === 0) return res.status(400).json({ error: '未選擇座位' });
    try {
        await pool.query('UPDATE seats SET is_booked = 1 WHERE id IN (?)', [seatIds]);
        res.json({ message: '訂票成功！' });
    } catch (error) {
        res.status(500).json({ error: '訂票失敗' });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`🚀 哈哈影城後端已啟動：http://localhost:${PORT}`);
    console.log('請訪問:file:///C:/cinema-backend/views/index.html 來查看前端頁面');
});