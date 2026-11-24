import express from "express"
import dotenv from "dotenv"
import mysql2 from "mysql2"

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

app.use(express.static('public'));
app.use(express.urlencoded({ extended: true})); 

app.set("view engine", "ejs")

app.get("/", (req, res) => {
    res.render("home"); 
});

app.get("/admin", (req, res) => {
    res.render("admin", { contacts });
});

app.get("/contact", (req, res) => {
    res.render("contact"); 
})

app.post("/submit-contact", async(req, res) => {
    const contact = req.body;
    console.log(contact); 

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
        contact.format ?? null // no radio picked = not sent
    ]

    const [result] = await pool.execute(sql, params);
    contact.id = result.insertId;
    console.log("A new row was inserted with ID", contact.id); 

    res.render('confirm', { contact });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});