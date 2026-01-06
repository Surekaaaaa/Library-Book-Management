import { useEffect, useState } from "react";

const API_URL = "https://library-book-management-4m9p.onrender.com/books";

function App() {
  const [books, setBooks] = useState([]);
  const [formData, setFormData] = useState({
    title: "",
    author: "",
    category: "",
    publishedYear: "",
    availableCopies: ""
  });
  const [editingId, setEditingId] = useState(null);

  // READ
  const fetchBooks = async () => {
    const res = await fetch(API_URL);
    const data = await res.json();
    setBooks(data);
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  // HANDLE INPUT
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // CREATE & UPDATE
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (editingId) {
      // UPDATE full book
      await fetch(`${API_URL}/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
    } else {
      // CREATE new book
      await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify([formData]) // backend expects an array for insertMany
      });
    }

    setFormData({
      title: "",
      author: "",
      category: "",
      publishedYear: "",
      availableCopies: ""
    });
    setEditingId(null);
    fetchBooks();
  };

  // EDIT
  const handleEdit = (book) => {
    setFormData({
      title: book.title,
      author: book.author,
      category: book.category,
      publishedYear: book.publishedYear,
      availableCopies: book.availableCopies
    });
    setEditingId(book._id);
  };

  // DELETE
  const handleDelete = async (id) => {
    await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    fetchBooks();
  };

  return (
    <div style={{ padding: "30px", maxWidth: "700px", margin: "auto" }}>
      <h1>📚 Library Book Management</h1>

      <form onSubmit={handleSubmit}>
        <input name="title" placeholder="Title" value={formData.title} onChange={handleChange} required />
        <input name="author" placeholder="Author" value={formData.author} onChange={handleChange} required />
        <input name="category" placeholder="Category" value={formData.category} onChange={handleChange} required />
        <input name="publishedYear" placeholder="Published Year" type="number" value={formData.publishedYear} onChange={handleChange} required />
        <input name="availableCopies" placeholder="Available Copies" type="number" value={formData.availableCopies} onChange={handleChange} required />
        <button type="submit">{editingId ? "Update Book" : "Add Book"}</button>
      </form>

      <hr />

      <ul>
        {books.map((book) => (
          <li key={book._id}>
            <strong>{book.title}</strong> — {book.author} ({book.category}, {book.publishedYear}) | Copies: {book.availableCopies}
            <br />
            <button onClick={() => handleEdit(book)}>Edit</button>
            <button onClick={() => handleDelete(book._id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
