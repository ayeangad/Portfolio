import fs from 'fs';
const jsxString = fs.readFileSync('src/pages/writing/RetrievalArena.tsx', 'utf-8');

let content = jsxString.split('<div className="article-content"')[1] || '';
content = content.replace(/<pre\b[^>]*>[\s\S]*?<\/pre>/gi, '');
content = content.replace(/<table\b[^>]*>[\s\S]*?<\/table>/gi, '');
content = content.replace(/<figcaption\b[^>]*>[\s\S]*?<\/figcaption>/gi, '');
content = content.replace(/<[^>]+>/g, ' ');

const words = content.trim().split(/\s+/).filter(word => word.length > 0).length;
console.log(Math.ceil(words / 190));
