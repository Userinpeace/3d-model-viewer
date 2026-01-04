# 🌌 Interactive 3D Model Viewer with Night Sky Effects

A stunning interactive 3D web application featuring a model viewer set in a beautiful cosmic night sky environment, built with Three.js and WebGL.

![Project Preview](https://img.shields.io/badge/Three.js-r155-blue) ![JavaScript](https://img.shields.io/badge/JavaScript-ES6-yellow) ![WebGL](https://img.shields.io/badge/WebGL-Enabled-green)

## ✨ Features

- **Interactive 3D Model Viewing** - Full orbit controls with mouse/touch support
- **Beautiful Night Sky** - 80+ twinkling stars with color variations
- **Dynamic Effects** - Shooting stars, comets, and floating particles
- **GLTF Model Support** - Load and display 3D models with textures
- **Responsive Design** - Works on desktop and mobile devices
- **Professional Lighting** - Realistic lighting with shadows
- **Smooth Animations** - 60 FPS rendering performance

## 🎨 Visual Effects

- ✨ **Star Field** - Procedurally generated with realistic colors
- 🌠 **Shooting Stars** - Frequent meteors with colorful trails
- ☄️ **Comets** - Slower moving objects with glow effects
- 💫 **Sparkles** - Floating particles around the model
- 🌍 **Atmosphere** - Depth and immersion through effects

## 🛠️ Technologies

- **Three.js r155** - 3D graphics library
- **WebGL** - Hardware-accelerated rendering
- **GLTFLoader** - 3D model loading
- **OrbitControls** - Interactive camera controls
- **ES6 Modules** - Modern JavaScript
- **HTML5 & CSS3** - Structure and styling

## 📂 Project Structure

```
3d2/
├── index.html              # Main application page
├── main.js                 # 3D scene logic and animations
├── style.css               # Styling and layout
├── libs/                   # Three.js libraries
│   ├── three.module.js     # Core Three.js library
│   ├── GLTFLoader.js       # GLTF model loader
│   └── OrbitControls.js    # Camera controls
├── 3dpea.com_model/        # 3D model assets
│   ├── model.gltf          # Model definition
│   ├── model_0.bin         # Model geometry
│   └── textures/           # Model textures
│       └── image_0.png
└── README.md               # Project documentation
```

## 🚀 Getting Started

### Prerequisites

- Modern web browser (Chrome, Firefox, Edge, Safari)
- Python 3.x (for local server) or any other HTTP server

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/3d-model-viewer.git
   cd 3d-model-viewer
   ```

2. **Start a local server**
   
   Using Python:
   ```bash
   python -m http.server 8000
   ```
   
   Or using Node.js:
   ```bash
   npx http-server -p 8000
   ```

3. **Open in browser**
   ```
   http://localhost:8000
   ```

### Why do I need a server?

ES6 modules require a proper HTTP server due to CORS security policies. You cannot open `index.html` directly from the file system.

## 🎮 Controls

| Action | Control |
|--------|---------|
| **Rotate** | Left mouse drag / One finger drag |
| **Zoom** | Mouse wheel / Pinch gesture |
| **Pan** | Right mouse drag / Two finger drag |

## 💻 Browser Support

- ✅ Chrome 90+
- ✅ Firefox 85+
- ✅ Safari 14+
- ✅ Edge 90+
- ✅ Modern mobile browsers with WebGL

## 🎯 Use Cases

- Portfolio showcase
- Product visualization
- Educational projects
- Learning Three.js
- Web development demonstrations
- Interactive art installations

## 📝 Code Highlights

### Creating the Star Field

```javascript
const starCount = 80;
const starGeometry = new THREE.BufferGeometry();
const starPositions = [];
const starColors = [];

for (let i = 0; i < starCount; i++) {
  const r = 200 + Math.random() * 200;
  const theta = Math.random() * 2 * Math.PI;
  const phi = Math.acos(2 * Math.random() - 1);
  
  starPositions.push(
    r * Math.sin(phi) * Math.cos(theta),
    r * Math.sin(phi) * Math.sin(theta),
    r * Math.cos(phi)
  );
  starColors.push(1, 1, 1);
}
```

### Loading GLTF Models

```javascript
const loader = new GLTFLoader();
loader.load('model.gltf', function (gltf) {
  gltf.scene.scale.set(100, 100, 100);
  scene.add(gltf.scene);
});
```

## 🔧 Customization

### Change Star Count
```javascript
const starCount = 200; // Increase for more stars
```

### Adjust Shooting Star Frequency
```javascript
setInterval(spawnShootingStar, 1000); // Spawn every 1 second
```

### Modify Camera Position
```javascript
camera.position.set(0, 0, 200); // x, y, z coordinates
```

## 🐛 Troubleshooting

**Problem:** Black screen or nothing appears
- **Solution:** Make sure you're using an HTTP server, not opening the file directly

**Problem:** Model doesn't load
- **Solution:** Check browser console for errors, ensure model files are in the correct path

**Problem:** JavaScript errors about modules
- **Solution:** Verify that import paths in GLTFLoader.js and OrbitControls.js use `'./three.module.js'`

## 📚 Learning Resources

- [Three.js Documentation](https://threejs.org/docs/)
- [Three.js Examples](https://threejs.org/examples/)
- [WebGL Fundamentals](https://webglfundamentals.org/)
- [GLTF Format](https://www.khronos.org/gltf/)

## 🤝 Contributing

Contributions are welcome! Feel free to:

1. Fork the project
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- Three.js team for the amazing 3D library
- GLTF format contributors
- Web development community

## 📧 Contact

Have questions or suggestions? Feel free to open an issue or reach out!

---

⭐ **If you found this project helpful, please consider giving it a star!** ⭐

Made with ❤️ using Three.js and WebGL
