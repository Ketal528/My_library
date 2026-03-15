const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// 1. Connection - Use 127.0.0.1 for stability
mongoose.connect('mongodb://127.0.0.1:27017/Mylibrary')
  .then(() => console.log("Database connected!"))
  .catch(err => console.error("Could not connect to MongoDB", err));

// 2. Schema
const bookSchema = new mongoose.Schema({
    title: { type: String, required: true },
    author: { type: String, required: true },
    isCompleted: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
});

const BookModel = mongoose.model("books", bookSchema);

// --- CRUD ROUTES ---

// CREATE: Add Book
app.post("/add", async (req, res) => {
    try {
        const newBook = new BookModel({
            title: req.body.title,
            author: req.body.author
        });
        const savedBook = await newBook.save();
        res.status(201).json(savedBook);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// READ: Get All Books
app.get("/get-books", async (req, res) => {
    const books = await BookModel.find().sort({ createdAt: -1 });
    res.json(books);
});

// UPDATE: Title and Author
app.put("/update-book/:id", async (req, res) => {
    const updated = await BookModel.findByIdAndUpdate(
        req.params.id,
        { title: req.body.title, author: req.body.author },
        { new: true }
    );
    res.json(updated);
});

// UPDATE: Toggle Status
app.put("/update-status/:id", async (req, res) => {
    const book = await BookModel.findById(req.params.id);
    book.isCompleted = !book.isCompleted;
    await book.save();
    res.json(book);
});

// DELETE: Remove Book
app.delete("/delete/:id", async (req, res) => {
    await BookModel.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted" });
});

app.listen(5000, () => console.log("Server running on http://localhost:5000"));