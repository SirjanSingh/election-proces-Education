# ElectIQ — Your Election Process Guide 🗳️

[![Deploy to Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FSirjanSingh%2Felection-proces-Education)

Welcome to **ElectIQ**, an interactive, step-by-step civic education platform designed to make the democratic election process transparent, engaging, and easy to understand.

**🌐 Live Demo:** [https://election-proces-education.vercel.app/](https://election-proces-education.vercel.app/)

## ✨ Features

- **Interactive Journey Wizard**: A comprehensive 5-step guide taking you from Voter Registration to Government Formation.
- **Election Simulation**: A custom, CSS-animated visual representation of a voter's journey through the polling booth and EVM storage.
- **ElectIQ AI Assistant**: An integrated chatbot answering common questions about EVMs, NOTA, secret ballots, and registration rules.
- **Premium Civic Aesthetic**: Designed with a bespoke "Civic Navy & Gold" palette, removing generic AI-generated imagery in favor of clean, hand-coded SVG illustrations.
- **High-Craft Animations**: Smooth entrance, scroll-progress, text-reveal, and blur animations powered by Framer Motion.

## 🛠️ Technology Stack

- **Framework**: React 19 + Vite
- **Animations**: Framer Motion & CSS Keyframes
- **Styling**: Vanilla CSS (CSS Variables, Flexbox, CSS Grid)
- **Deployment**: Vercel Ready

## 🚀 Getting Started

To run this project locally:

1. **Clone the repository:**
   ```bash
   git clone https://github.com/SirjanSingh/election-proces-Education.git
   cd election-proces-Education
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```

4. **Build for production:**
   ```bash
   npm run build
   ```

## 📦 Vercel Deployment

This project uses standard Vite configuration and is natively ready to be deployed to Vercel without any additional `vercel.json` configuration.

When deploying on Vercel:
- **Framework Preset**: Vite
- **Build Command**: `npm run build` or `vite build`
- **Output Directory**: `dist`

## 🎨 Design Philosophy

ElectIQ was built to step away from "synthetic" or AI-generated aesthetics. By utilizing pure CSS implementations of complex animations and hand-drawing SVGs directly into the React components, we achieve a look that feels authoritative, secure, and professional—reflecting the very nature of the democratic process.
