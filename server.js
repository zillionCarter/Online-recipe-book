const express = require('express');
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3000;
const RECIPES_DIR = path.join(__dirname, 'recipes');

app.use(bodyParser.json());
app.use(express.static('public')); // Your HTML/JS goes in /public

// Ensure recipes folder exists
if (!fs.existsSync(RECIPES_DIR)) {
    fs.mkdirSync(RECIPES_DIR, { recursive: true });
}

// Save new recipe as HTML
app.post('/api/recipe', (req, res) => {
    const { title, ingredients, instructions, author } = req.body;
    const safeTitle = title.replace(/[^a-zA-Z0-9]/g, "_");
    const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>${title}</title></head>
<body>
<h1>${title}</h1>
<div><strong>By:</strong> ${author || 'Unknown'}</div>
<h2>Ingredients</h2>
<ul>${ingredients.split('\n').map(x=>`<li>${x}</li>`).join('')}</ul>
<h2>Instructions</h2>
<ol>${instructions.split('\n').map(x=>`<li>${x}</li>`).join('')}</ol>
</body>
</html>
`;
    fs.writeFileSync(path.join(RECIPES_DIR, `${safeTitle}.html`), html);
    res.json({ success: true });
});

// Get all recipes (as file list)
app.get('/api/recipes', (req, res) => {
    const files = fs.readdirSync(RECIPES_DIR).filter(f=>f.endsWith('.html'));
    res.json({ recipes: files });
});

// Serve HTML files for recipes
app.get('/recipes/:recipeFile', (req, res) => {
    const recipeFile = req.params.recipeFile;
    res.sendFile(path.join(RECIPES_DIR, recipeFile));
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}/`);
});
