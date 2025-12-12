export async function fetchBooks() {
const res = await fetch('/api/books');
if (!res.ok) throw new Error('Failed to fetch books');
return res.json();
}


export async function uploadBook(formData) {
const res = await fetch('/api/books', { method: 'POST', body: formData });
if (!res.ok) throw new Error(await res.text());
return res.json();
}