import React, { useState } from 'react';
import UploadBook from './components/UploadBook';
import BookList from './components/BookList';


export default function App() {
const [reloadFlag, setReloadFlag] = useState(0);
return (
<div style={{ maxWidth: 900, margin: '40px auto', padding: 16 }}>
<h1 style={{ marginBottom: 20 }}>My Book Library</h1>
<UploadBook onUploaded={() => setReloadFlag(f => f + 1)} />
<div style={{ marginTop: 24 }}>
<BookList key={reloadFlag} />
</div>
</div>
);
}