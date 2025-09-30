# 3D Model Viewer

<div align="center">

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![Docker](https://img.shields.io/badge/Docker-Ready-blue.svg)](https://www.docker.com/)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL-black.svg)](https://threejs.org/)

A modern, production-ready web application for uploading, managing, and viewing 3D models in real-time using Three.js and WebGL.

[Features](#-features) • [Tech Stack](#-tech-stack) • [Installation](#-installation) • [Usage](#-usage) • [API](#-api-endpoints) • [Docker](#-docker-deployment)

</div>

---

## Overview

The 3D Model Viewer is a full-stack web application that enables users to upload, visualize, and manage 3D models directly in the browser. Built with performance and scalability in mind, it supports multiple 3D file formats and provides an interactive viewing experience with orbit controls, zoom, and pan functionality.

Perfect for designers, engineers, and 3D artists who need a quick and reliable way to preview and share 3D models without requiring specialized software.

## Features

- **Multiple Format Support** - Supports OBJ, FBX, GLTF/GLB, STL, PLY, and DAE file formats
- **Interactive 3D Viewer** - Real-time rendering with orbit controls, zoom, and pan capabilities
- **Model Management** - Complete CRUD operations for uploading, viewing, and deleting models
- **Progress Tracking** - Real-time visual feedback during file uploads
- **Responsive Design** - Fully responsive interface that works seamlessly on desktop and mobile devices
- **Database Storage** - SQLite database for efficient model metadata management
- **File Validation** - Server-side validation with file type and size restrictions
- **Production Ready** - Docker containerization with Nginx reverse proxy for production deployments
- **RESTful API** - Clean API architecture for easy integration and extensibility

## Tech Stack

### Backend
- **Node.js** - JavaScript runtime environment
- **Express.js** - Fast, unopinionated web framework
- **SQLite3** - Lightweight, serverless database engine
- **Multer** - Middleware for handling multipart/form-data file uploads
- **CORS** - Cross-Origin Resource Sharing middleware

### Frontend
- **Three.js** - JavaScript 3D library for WebGL rendering
- **Vanilla JavaScript** - Pure JavaScript for application logic
- **HTML5/CSS3** - Modern web standards for UI/UX
- **WebGL** - Hardware-accelerated 3D graphics API

### DevOps & Infrastructure
- **Docker** - Container platform for consistent deployment
- **Docker Compose** - Multi-container orchestration
- **Nginx** - High-performance web server and reverse proxy
- **Nodemon** - Development server with hot-reload

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 18.x or higher ([Download](https://nodejs.org/))
- **npm** 9.x or higher (comes with Node.js)
- **Docker** 20.x or higher (optional, for containerized deployment) ([Download](https://www.docker.com/))
- **Docker Compose** 2.x or higher (optional, for production deployment)

## Installation

### Local Development Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd 3d-rendering-website
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create required directories**
   ```bash
   mkdir -p uploads
   ```

4. **Initialize the database**
   The SQLite database will be created automatically on first run.

## Usage

### Development Mode

Start the development server with auto-reload:

```bash
npm run dev
```

The application will be available at:
- **Frontend**: http://localhost:3001
- **API**: http://localhost:3001/api

The development server uses Nodemon, which automatically restarts when you make changes to the code.

### Production Mode

Start the production server:

```bash
npm start
```

### Accessing the Application

1. Open your browser and navigate to `http://localhost:3001`
2. Click the "Upload Model" button or drag and drop a 3D file
3. Select a supported 3D model file (max 50MB)
4. View your model in the interactive 3D viewer
5. Use mouse controls to orbit, zoom, and pan around the model

**Mouse Controls:**
- **Left Click + Drag**: Rotate the model
- **Right Click + Drag**: Pan the camera
- **Scroll Wheel**: Zoom in/out

## API Endpoints

The application provides a RESTful API for model management:

### Upload Model
```http
POST /api/upload
Content-Type: multipart/form-data

Body: { model: <file> }
```
**Response:**
```json
{
  "success": true,
  "id": 1,
  "filename": "1234567890-model.obj",
  "originalName": "model.obj",
  "url": "/uploads/1234567890-model.obj"
}
```

### List All Models
```http
GET /api/models
```
**Response:**
```json
[
  {
    "id": 1,
    "filename": "1234567890-model.obj",
    "original_name": "model.obj",
    "upload_date": "2024-07-19 12:00:00",
    "file_size": 1048576,
    "file_type": "application/octet-stream"
  }
]
```

### Get Model Details
```http
GET /api/models/:id
```
**Response:**
```json
{
  "id": 1,
  "filename": "1234567890-model.obj",
  "original_name": "model.obj",
  "upload_date": "2024-07-19 12:00:00",
  "file_size": 1048576,
  "file_type": "application/octet-stream"
}
```

### Delete Model
```http
DELETE /api/models/:id
```
**Response:**
```json
{
  "success": true
}
```

### Access Uploaded Files
```http
GET /uploads/:filename
```
Returns the raw 3D model file for rendering.

## Docker Deployment

The application includes full Docker support for production deployments with Nginx as a reverse proxy.

### Quick Start with Docker Compose

1. **Build and start all services**
   ```bash
   docker-compose up -d
   ```

2. **Access the application**
   - **HTTP**: http://localhost:8090
   - **HTTPS**: https://localhost:8443 (if SSL configured)

3. **View logs**
   ```bash
   # All services
   docker-compose logs -f

   # Specific service
   docker-compose logs -f app
   docker-compose logs -f nginx
   ```

4. **Stop services**
   ```bash
   docker-compose down
   ```

### Docker Architecture

The application uses a multi-container architecture:

- **App Container**: Node.js application server (port 3001)
- **Nginx Container**: Reverse proxy and static file server (ports 8090/8443)
- **Volumes**: Persistent storage for uploads and database

### Manual Docker Build

Build and run the application container manually:

```bash
# Build the image
docker build -t 3d-model-viewer .

# Run the container
docker run -d \
  -p 3001:3001 \
  -v $(pwd)/uploads:/app/uploads \
  -v $(pwd)/models.db:/app/models.db \
  -e NODE_ENV=production \
  --name 3d-viewer \
  3d-model-viewer
```

## Project Structure

```
3d-rendering-website/
├── backend/
│   └── server.js              # Express.js API server with routes
├── frontend/
│   ├── index.html             # Main HTML page
│   ├── css/
│   │   └── styles.css         # Application styles
│   └── js/
│       ├── app.js             # Main application logic
│       └── viewer.js          # Three.js 3D viewer implementation
├── docker/
│   ├── nginx.conf             # Nginx reverse proxy configuration
│   └── ssl/                   # SSL certificates (optional)
├── uploads/                   # Uploaded 3D model files (gitignored)
├── models.db                  # SQLite database (gitignored)
├── Dockerfile                 # Docker container configuration
├── docker-compose.yml         # Multi-container orchestration
├── package.json               # Node.js dependencies and scripts
├── package-lock.json          # Locked dependency versions
├── .dockerignore              # Docker build exclusions
├── .gitignore                 # Git exclusions
└── README.md                  # This file
```

## Configuration

### Environment Variables

Configure the application using environment variables:

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `PORT` | Server port number | `3001` | No |
| `NODE_ENV` | Environment mode | `development` | No |

**Example:**
```bash
PORT=8080 NODE_ENV=production npm start
```

### File Upload Configuration

The application enforces the following upload restrictions (configurable in `backend/server.js`):

- **Maximum File Size**: 50MB
- **Supported Formats**: `.obj`, `.fbx`, `.gltf`, `.glb`, `.dae`, `.ply`, `.stl`
- **Storage Location**: `./uploads` directory

To modify these settings, edit the multer configuration in `backend/server.js`:

```javascript
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024 // Adjust size limit here
  }
});
```

### Nginx Configuration

The Nginx reverse proxy configuration is located at `docker/nginx.conf`. Key features:

- Reverse proxy to Node.js application
- Static file serving
- Gzip compression
- Client body size limits
- SSL/TLS support (configure in `docker/ssl/`)

## Supported 3D File Formats

| Format | Extension | Description |
|--------|-----------|-------------|
| **Wavefront OBJ** | `.obj` | Industry-standard 3D geometry format |
| **Autodesk FBX** | `.fbx` | Comprehensive 3D authoring format |
| **glTF** | `.gltf`, `.glb` | Modern web-optimized 3D format (recommended) |
| **STL** | `.stl` | Stereolithography format for 3D printing |
| **PLY** | `.ply` | Polygon File Format |
| **COLLADA** | `.dae` | Open standard for 3D asset exchange |

**Note:** For best performance and compatibility, we recommend using **glTF/GLB** format, which is optimized for web delivery.

## Browser Compatibility

The application requires a modern browser with WebGL support:

| Browser | Minimum Version |
|---------|----------------|
| Chrome/Chromium | 60+ |
| Firefox | 55+ |
| Safari | 11+ |
| Edge | 79+ |

**Check WebGL support:** Visit [WebGL Report](https://webglreport.com/) to verify your browser compatibility.

## Development

### Adding New Model Formats

To add support for additional 3D formats:

1. **Add the Three.js loader script** to `frontend/index.html`:
   ```html
   <script src="https://cdn.jsdelivr.net/npm/three@0.150.0/examples/js/loaders/NewFormatLoader.js"></script>
   ```

2. **Implement the loader** in `frontend/js/viewer.js`:
   ```javascript
   case 'newformat':
     loader = new THREE.NewFormatLoader();
     break;
   ```

3. **Update file filter** in `backend/server.js`:
   ```javascript
   const allowedTypes = ['.obj', '.fbx', '.gltf', '.glb', '.dae', '.ply', '.stl', '.newformat'];
   ```

4. **Update UI documentation** with the new format

### Customizing the 3D Viewer

Modify `frontend/js/viewer.js` to customize:

- **Lighting**: Adjust ambient, directional, and point lights
- **Camera**: Configure position, FOV, and clipping planes
- **Materials**: Change material properties and shaders
- **Controls**: Customize orbit control behavior
- **Post-Processing**: Add effects like bloom, SSAO, or color correction

Example:
```javascript
// Customize lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
const directionalLight = new THREE.DirectionalLight(0xffffff, 0.6);
directionalLight.position.set(1, 2, 3);
```

### Development Tips

- Use `npm run dev` for hot-reload during development
- Check browser console for Three.js warnings and errors
- Monitor server logs for API debugging
- Test with various model sizes and formats
- Validate CORS settings for cross-origin requests

## Screenshots

<div align="center">

### Main Interface
*Upload and manage your 3D models*

### 3D Viewer
*Interactive real-time rendering*

### Model Gallery
*Browse your uploaded models*

</div>

> **Note:** Add your own screenshots by placing images in a `screenshots/` directory and updating these paths.

## Security Features

The application implements several security measures:

- **File Type Validation**: Server-side MIME type checking
- **Upload Size Limits**: Prevents denial-of-service attacks
- **Input Sanitization**: Protects against XSS and injection attacks
- **CORS Protection**: Configurable cross-origin policies
- **Security Headers**: Nginx-based security headers (X-Frame-Options, etc.)
- **Path Traversal Prevention**: Secure file path handling

## Troubleshooting

### Common Issues

**Models not loading**
- Verify the file format is supported
- Check that the file size is under 50MB
- Ensure the file is not corrupted
- Check browser console for Three.js errors

**Upload failures**
- Verify the server has write permissions to the `uploads/` directory
- Check available disk space
- Ensure the file meets validation requirements
- Review server logs for specific error messages

**Performance issues**
- Large models (>10MB) may require optimization
- Consider using glTF/GLB format for better compression
- Reduce polygon count in your 3D modeling software
- Check browser GPU capabilities

**Database errors**
- Ensure `models.db` has proper read/write permissions
- Check that SQLite is properly installed
- Review database integrity with `sqlite3 models.db "PRAGMA integrity_check;"`

### Viewing Logs

**Development mode:**
```bash
npm run dev  # Logs appear in console
```

**Production Docker:**
```bash
# Application logs
docker-compose logs -f app

# Nginx logs
docker-compose logs -f nginx

# All logs
docker-compose logs -f
```

**Database inspection:**
```bash
sqlite3 models.db
sqlite> SELECT * FROM models;
sqlite> .exit
```

## Performance Optimization

### For Large Models

1. **Use glTF/GLB format** - Better compression than OBJ/FBX
2. **Enable Draco compression** - Can reduce file size by 90%
3. **Optimize geometry** - Reduce polygon count in modeling software
4. **Use texture compression** - Compress texture images before uploading

### For Production

1. **Enable Gzip compression** - Already configured in Nginx
2. **Use CDN** - Serve static assets from a CDN
3. **Implement caching** - Browser and server-side caching
4. **Load balancing** - Use multiple application instances

## Contributing

We welcome contributions from the community! Here's how you can help:

1. **Fork the repository**
   ```bash
   git clone https://github.com/yourusername/3d-rendering-website.git
   ```

2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```

3. **Make your changes**
   - Follow existing code style
   - Add comments for complex logic
   - Update documentation as needed

4. **Test thoroughly**
   - Test with multiple file formats
   - Verify on different browsers
   - Check mobile responsiveness

5. **Commit your changes**
   ```bash
   git commit -m "Add amazing feature"
   ```

6. **Push to your fork**
   ```bash
   git push origin feature/amazing-feature
   ```

7. **Submit a Pull Request**
   - Provide a clear description of changes
   - Reference any related issues
   - Include screenshots for UI changes

### Code Style

- Use ES6+ JavaScript features
- Follow Node.js best practices
- Write descriptive variable and function names
- Add JSDoc comments for functions
- Keep functions small and focused

## License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

```
MIT License

Copyright (c) 2024 3D Rendering Team

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Roadmap

Future enhancements planned for this project:

- [ ] User authentication and authorization
- [ ] Model annotation and measurement tools
- [ ] Multiple viewing modes (wireframe, solid, shaded)
- [ ] Model comparison and diff visualization
- [ ] WebXR/VR viewer support
- [ ] Collaborative viewing sessions
- [ ] Model format conversion API
- [ ] Advanced material editing
- [ ] Animation playback support
- [ ] Cloud storage integration (AWS S3, Google Cloud Storage)
- [ ] Real-time collaboration features
- [ ] Mobile app (React Native)

## Support

If you encounter any issues or have questions:

- **Issues**: [GitHub Issues](https://github.com/yourusername/3d-rendering-website/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/3d-rendering-website/discussions)
- **Email**: support@example.com

## Acknowledgments

Built with:
- [Three.js](https://threejs.org/) - 3D graphics library
- [Express.js](https://expressjs.com/) - Web framework
- [Node.js](https://nodejs.org/) - JavaScript runtime
- [Docker](https://www.docker.com/) - Container platform
- [Nginx](https://nginx.org/) - Web server

---

<div align="center">

**Made with by 3D Rendering Team**

[⬆ Back to Top](#3d-model-viewer)

</div>
