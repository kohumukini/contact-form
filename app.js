import express from "express";
import dotenv from "dotenv";
import mysql2 from "mysql2";
import session from "express-session";
import { validateForm } from "./validation.js";

dotenv.config(); 

const app = express(); 
const PORT = 3002; 

const contacts = []

const pool = mysql2.createPool({
    host: process.env.DB_HOST, 
    user: process.env.DB_USER, 
    password: process.env.DB_PASSWORD, 
    database: process.env.DB, 
    port: process.env.DB_PORT,
}).promise();

function requireLogin(req, res, next) {
    if (req.session.login) next(); 
    else res.redirect('/login')
}

app.use(express.static('public'));
app.use(express.urlencoded({ extended: true})); 

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false
}));

app.set("view engine", "ejs")

app.get("/", (req, res) => {
    res.render("home"); 
});

app.get("/admin", requireLogin, async (req, res) => {
    try {
        const [contacts] = await pool.query('SELECT * FROM contacts ORDER BY timestamp DESC');
        console.log(contacts);
        res.render("admin", { contacts })
    } catch(err) {
        console.log('Database error:', err);
        res.status(500).render("error", { message: 'Sorry, we couldn\'t access the database. Please try again later.' })
    } 
});

app.get("/contact", (req, res) => {
    res.render("contact", { errors: [] });
});

app.get("/portfolio", (req, res) => {
    res.render("portfolio")
});

app.get("/login", (req, res) => {
    if (req.session.login) res.redirect("/admin");
    else res.render("login", { error: req.query.error ? "Invalid Username or Password" : null });
});

app.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/login');
    })
});

app.post("/login", (req, res) => {
    const username = req.body.username; 
    const password = req.body.password; 

    if (username === process.env.ADMIN_USER && 
        password === process.env.ADMIN_PASSWORD) {
            req.session.login = true; 
            res.redirect('/admin'); 
        } else {
            res.redirect('/login?error=1');
        }
});

app.post("/submit-contact", async(req, res) => {
    const contact = req.body;
    console.log(contact);

    const errors = validateForm(contact);
    if (errors.length) return res.status(400).render("contact", { errors });

    const sql = `
    INSERT INTO contacts (
        first_name, last_name, job_title, company, linkedin_url, email, met_at, other, message, mailing_list, email_format
    ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
    )`

    const params = [
        contact.fname,
        contact.lname,
        contact.title,
        contact.company,
        contact.linkedin,
        contact.email,
        contact.meet,
        contact["select-other"],
        contact.message,
        contact["messaging-list"] === "true", // unchecked box isn't sent at all
        contact["messaging-list"] === "true" ? contact.format : null // format only matters for subscribers
    ]
    try {
        const [result] = await pool.execute(sql, params);
        contact.id = result.insertId;
        console.log("A new row was inserted with ID", contact.id); 

        res.render('confirm', { contact });
    } catch (err) {
        console.log("Database Error:", err); 
        res.status(500).render("error", { message: 'Sorry, we couldn\'t save your message. Please try again later.' })
    }
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});