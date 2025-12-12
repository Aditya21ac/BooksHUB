import React, { useEffect, useState } from 'react';
import { fetchBooks } from '../api';


export default function BookList() {
const [books, setBooks] = useState([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState('');


async function load() {
try {
setLoading(true);
const data = await fetchBooks();
setBooks(data);
} catch (err) {
setError('Cannot load books');
} finally {
setLoading(false);
}
}


useEffect(() => { load(); }, []);


if (loading) return <div>Loading books...</div>;
if (error) return <div style={{ color: 'crimson' }}>{error}</div>;


return (
<div>
<h3>Books</h3>
<ul style={{ paddingLeft: 0 }}>
{books.map(b => (
<li key={b.id} style={{ marginBottom: 12, listStyle: 'none', borderBottom: '1px solid #eee', paddingBottom: 8 }}>
<div style={{ fontWeight: 600 }}>{b.title || b.original_name}</div>
<div style={{ fontSize: 13, color: '#555' }}>{b.original_name} — {(b.size/1024/1024).toFixed(2)} MB</div>
<div style={{ marginTop: 6 }}>
<a href={`/api/books/${b.id}/download`} style={{ marginRight: 12 }}>Download</a>
<a target="_blank" rel="noopener noreferrer" href={`/uploads/${b.filename}`}>View</a>
</div>
</li>
))}
</ul>
</div>
);
}