import React, { useState } from 'react';
import { uploadBook } from '../api';


export default function UploadBook({ onUploaded }) {
const [file, setFile] = useState(null);
const [title, setTitle] = useState('');
const [loading, setLoading] = useState(false);
const [error, setError] = useState('');


async function handleSubmit(e) {
e.preventDefault();
setError('');
if (!file) return setError('Please select a PDF file');


const fd = new FormData();
fd.append('pdf', file);
fd.append('title', title);


try {
setLoading(true);
const book = await uploadBook(fd);
setFile(null);
setTitle('');
onUploaded && onUploaded(book);
} catch (err) {
setError(err.message || 'Upload failed');
} finally {
setLoading(false);
}
}


return (
<form onSubmit={handleSubmit} style={{ border: '1px solid #e5e7eb', padding: 16, borderRadius: 8 }}>
<div style={{ marginBottom: 8 }}>
<label style={{ display: 'block', marginBottom: 4 }}>Title (optional)</label>
<input value={title} onChange={e => setTitle(e.target.value)} placeholder="Book title" style={{ width: '100%', padding: 8 }} />
</div>


<div style={{ marginBottom: 8 }}>
<label style={{ display: 'block', marginBottom: 4 }}>Select PDF</label>
<input type="file" accept="application/pdf" onChange={e => setFile(e.target.files[0])} />
</div>


{error && <div style={{ color: 'crimson', marginBottom: 8 }}>{error}</div>}


<button type="submit" disabled={loading} style={{ padding: '8px 12px' }}>{loading ? 'Uploading...' : 'Upload Book'}</button>
</form>
);
}