class ModelViewer {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;
    this.model = null;
    this.lights = [];
    
    this.init();
  }

  init() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1a1a1a);

    this.camera = new THREE.PerspectiveCamera(
      75,
      this.container.clientWidth / this.container.clientHeight,
      0.1,
      1000
    );
    this.camera.position.set(5, 5, 5);

    this.renderer = new THREE.WebGLRenderer({ 
      antialias: true,
      alpha: true 
    });
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    
    this.container.appendChild(this.renderer.domElement);

    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.25;
    this.controls.enableZoom = true;

    this.setupLights();
    this.setupHelpers();
    this.animate();

    window.addEventListener('resize', () => this.onWindowResize());
  }

  setupLights() {
    const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
    this.scene.add(ambientLight);
    this.lights.push(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(10, 10, 5);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    this.scene.add(directionalLight);
    this.lights.push(directionalLight);

    const light2 = new THREE.DirectionalLight(0xffffff, 0.5);
    light2.position.set(-10, -10, -5);
    this.scene.add(light2);
    this.lights.push(light2);
  }

  setupHelpers() {
    const gridHelper = new THREE.GridHelper(20, 20, 0x888888, 0x444444);
    this.scene.add(gridHelper);

    const axesHelper = new THREE.AxesHelper(5);
    this.scene.add(axesHelper);
  }

  loadModel(url, fileExtension) {
    if (this.model) {
      this.scene.remove(this.model);
      this.model = null;
    }

    const loadingManager = new THREE.LoadingManager();
    
    loadingManager.onLoad = () => {
      console.log('Model loaded successfully');
      this.fitCameraToModel();
    };

    loadingManager.onError = (error) => {
      console.error('Error loading model:', error);
      this.showError('Failed to load 3D model');
    };

    const extension = fileExtension.toLowerCase();
    
    try {
      switch (extension) {
        case '.gltf':
        case '.glb':
          this.loadGLTF(url, loadingManager);
          break;
        case '.obj':
          this.loadOBJ(url, loadingManager);
          break;
        case '.fbx':
          this.loadFBX(url, loadingManager);
          break;
        case '.stl':
          this.loadSTL(url, loadingManager);
          break;
        case '.ply':
          this.loadPLY(url, loadingManager);
          break;
        default:
          throw new Error(`Unsupported file format: ${extension}`);
      }
    } catch (error) {
      console.error('Error loading model:', error);
      this.showError(error.message);
    }
  }

  loadGLTF(url, loadingManager) {
    const loader = new THREE.GLTFLoader(loadingManager);
    loader.load(url, (gltf) => {
      this.model = gltf.scene;
      this.scene.add(this.model);
      
      this.model.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
    });
  }

  loadOBJ(url, loadingManager) {
    const loader = new THREE.OBJLoader(loadingManager);
    loader.load(url, (object) => {
      this.model = object;
      this.scene.add(this.model);
      
      this.model.traverse((child) => {
        if (child.isMesh) {
          child.material = new THREE.MeshLambertMaterial({ color: 0x888888 });
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
    });
  }

  loadFBX(url, loadingManager) {
    const loader = new THREE.FBXLoader(loadingManager);
    loader.load(url, (object) => {
      this.model = object;
      this.scene.add(this.model);
      
      this.model.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
    });
  }

  loadSTL(url, loadingManager) {
    const loader = new THREE.STLLoader(loadingManager);
    loader.load(url, (geometry) => {
      const material = new THREE.MeshLambertMaterial({ color: 0x888888 });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      
      this.model = mesh;
      this.scene.add(this.model);
    });
  }

  loadPLY(url, loadingManager) {
    const loader = new THREE.PLYLoader(loadingManager);
    loader.load(url, (geometry) => {
      geometry.computeVertexNormals();
      const material = new THREE.MeshLambertMaterial({ color: 0x888888 });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      
      this.model = mesh;
      this.scene.add(this.model);
    });
  }

  fitCameraToModel() {
    if (!this.model) return;

    const box = new THREE.Box3().setFromObject(this.model);
    const size = box.getSize(new THREE.Vector3()).length();
    const center = box.getCenter(new THREE.Vector3());

    this.controls.target.copy(center);
    this.camera.position.copy(center);
    this.camera.position.x += size;
    this.camera.position.y += size * 0.5;
    this.camera.position.z += size;
    this.camera.lookAt(center);

    this.controls.maxDistance = size * 10;
    this.controls.update();
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  onWindowResize() {
    this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
  }

  showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    errorDiv.style.cssText = `
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: rgba(255, 0, 0, 0.1);
      border: 1px solid #ff0000;
      color: #ff0000;
      padding: 20px;
      border-radius: 5px;
      z-index: 1000;
    `;
    
    this.container.appendChild(errorDiv);
    
    setTimeout(() => {
      if (errorDiv.parentNode) {
        errorDiv.parentNode.removeChild(errorDiv);
      }
    }, 5000);
  }

  reset() {
    if (this.model) {
      this.scene.remove(this.model);
      this.model = null;
    }
    
    this.camera.position.set(5, 5, 5);
    this.controls.target.set(0, 0, 0);
    this.controls.update();
  }
}