#!/bin/bash

# Biodiversity Defender - GitHub Pages Deployment Script

echo "🎮 Building Biodiversity Defender..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Build failed!"
    exit 1
fi

echo "✅ Build successful!"
echo "📦 Deploying to GitHub Pages..."

# Deploy to gh-pages branch
git subtree push --prefix dist origin gh-pages

if [ $? -eq 0 ]; then
    echo "🚀 Deployment successful!"
    echo "Your game will be live at: https://yourusername.github.io/biogame"
else
    echo "❌ Deployment failed. Make sure you have a gh-pages branch set up."
    echo "Run: git checkout -b gh-pages"
fi
