import React, { useState, useEffect } from "react";
import axios from "axios";

function App() {
  // Input states
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [books, setBooks] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  // Edit states
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editAuthor, setEditAuthor] = useState("");

  const API_URL = "http://localhost:5000";

  // 1. Fetch books on load
  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      const res = await axios.get(`${API_URL}/get-books`);
      setBooks(res.data);
    } catch (err) {
      console.error("Error fetching books:", err);
    }
  };

  // 2. Add a new book
  const addBook = async () => {
    if (!title || !author) return alert("Please fill in both Title and Author");
    try {
      const res = await axios.post(`${API_URL}/add`, { title, author });
      // Use functional update to ensure state is fresh
      setBooks((prevBooks) => [res.data, ...prevBooks]);
      setTitle("");
      setAuthor("");
    } catch (err) {
      console.error("Add failed:", err);
      alert("Check if server is running on port 5000");
    }
  };

  // 3. Update both Title and Author
  const updateBook = async (id) => {
    try {
      const res = await axios.put(`${API_URL}/update-book/${id}`, {
        title: editTitle,
        author: editAuthor
      });
      setBooks(books.map((b) => (b._id === id ? res.data : b)));
      setEditingId(null);
    } catch (err) {
      console.error("Update failed:", err);
    }
  };

  // 4. Toggle "Done" status
  const toggleComplete = async (id) => {
    try {
      const res = await axios.put(`${API_URL}/update-status/${id}`);
      setBooks(books.map((b) => (b._id === id ? res.data : b)));
    } catch (err) {
      console.error("Toggle failed:", err);
    }
  };

  // 5. Delete a book
  const deleteBook = async (id) => {
    try {
      await axios.delete(`${API_URL}/delete/${id}`);
      setBooks(books.filter((b) => b._id !== id));
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  // 6. Search Filter
  const filteredBooks = books.filter((b) =>
    b.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ maxWidth: "700px", margin: "40px auto", padding: "20px", textAlign: "center", fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif" }}>
      <h1 style={{ color: "#333" }}>📚 My Book Library</h1>

      {/* --- Search --- */}
      <input
        placeholder="🔍 Search for a book title..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={{ width: "100%", padding: "12px", marginBottom: "25px", borderRadius: "8px", border: "1px solid #ddd", fontSize: "16px" }}
      />

      {/* --- Add Form --- */}
      <div style={{ background: "#f8f9fa", padding: "20px", borderRadius: "10px", marginBottom: "30px", border: "1px solid #eee" }}>
        <h3 style={{ marginTop: 0 }}>Add New Book</h3>
        <div style={{ display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap" }}>
          <input value={title} placeholder="Book Title" onChange={(e) => setTitle(e.target.value)} style={{ padding: "10px", borderRadius: "4px", border: "1px solid #ccc" }} />
          <input value={author} placeholder="Author Name" onChange={(e) => setAuthor(e.target.value)} style={{ padding: "10px", borderRadius: "4px", border: "1px solid #ccc" }} />
          <button onClick={addBook} style={{ padding: "10px 20px", background: "#28a745", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer", fontWeight: "bold" }}>Add Book</button>
        </div>
      </div>

      {/* --- Books List --- */}
      <ul style={{ listStyle: "none", padding: 0 }}>
        {filteredBooks.map((book) => (
          <li key={book._id} style={{ borderBottom: "1px solid #eee", padding: "15px", display: "flex", justifyContent: "space-between", alignItems: "center", backgroundColor: book.isCompleted ? "#fcfcfc" : "#fff" }}>
            
            {editingId === book._id ? (
              /* --- Edit Mode --- */
              <div style={{ display: "flex", flex: 1, gap: "10px" }}>
                <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} style={{ padding: "5px", flex: 1 }} />
                <input value={editAuthor} onChange={(e) => setEditAuthor(e.target.value)} style={{ padding: "5px", flex: 1 }} />
                <button onClick={() => updateBook(book._id)} style={{ background: "#4CAF50", color: "white", border: "none", padding: "5px 10px", borderRadius: "4px" }}>Save</button>
                <button onClick={() => setEditingId(null)} style={{ padding: "5px 10px", borderRadius: "4px" }}>Cancel</button>
              </div>
            ) : (
              /* --- Display Mode --- */
              <>
                <div style={{ textAlign: "left" }}>
                  <span style={{ 
                    fontSize: "18px", 
                    fontWeight: "bold", 
                    textDecoration: book.isCompleted ? "line-through" : "none",
                    color: book.isCompleted ? "#888" : "#000"
                  }}>
                    {book.title}
                  </span>
                  <div style={{ fontSize: "14px", color: "#666" }}>by {book.author}</div>
                  <small style={{ color: "#aaa", fontSize: "11px" }}>{new Date(book.createdAt).toLocaleDateString()}</small>
                </div>

                <div style={{ display: "flex", gap: "8px" }}>
                  <button onClick={() => { 
                    setEditingId(book._id); 
                    setEditTitle(book.title); 
                    setEditAuthor(book.author); 
                  }} style={{ background: "#e0e0e0", border: "none", padding: "5px 10px", borderRadius: "4px", cursor: "pointer" }}>Edit</button>
                  
                  <button onClick={() => toggleComplete(book._id)} style={{ background: book.isCompleted ? "#ffc107" : "#17a2b8", color: "white", border: "none", padding: "5px 10px", borderRadius: "4px", cursor: "pointer" }}>
                    {book.isCompleted ? "Undo" : "Done"}
                  </button>
                  
                  <button onClick={() => deleteBook(book._id)} style={{ background: "#dc3545", color: "white", border: "none", padding: "5px 10px", borderRadius: "4px", cursor: "pointer" }}>Delete</button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
      
      {filteredBooks.length === 0 && <p style={{ color: "#999", marginTop: "20px" }}>No books found. Add one above!</p>}
    </div>
  );
}

export default App;