class App {
  constructor() {
    this.viewer = null;
    this.models = [];
    this.currentModel = null;
    
    this.init();
  }

  init() {
    this.viewer = new ModelViewer('viewer-container');
    
    // Wait for DOM to be fully ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        this.setupEventListeners();
        this.loadModelList();
      });
    } else {
      this.setupEventListeners();
      this.loadModelList();
    }
  }

  setupEventListeners() {
    const uploadForm = document.getElementById('upload-form');
    const fileInput = document.getElementById('file-input');
    const uploadBtn = document.getElementById('upload-btn');
    const fileInfo = document.getElementById('file-info');

    // Debug: Check if elements exist
    console.log('Elements found:', {
      uploadForm: !!uploadForm,
      fileInput: !!fileInput,
      uploadBtn: !!uploadBtn,
      fileInfo: !!fileInfo
    });

    if (!uploadBtn || !fileInput) {
      console.error('Required elements not found!');
      return;
    }

    uploadBtn.addEventListener('click', (e) => {
      console.log('Upload button clicked');
      console.log('File input element:', fileInput);
      console.log('File input type:', fileInput.type);
      
      // Try multiple approaches
      try {
        fileInput.click();
        console.log('fileInput.click() called');
      } catch (error) {
        console.error('Error calling fileInput.click():', error);
      }
      
      // Alternative approach
      setTimeout(() => {
        try {
          const event = new MouseEvent('click', {
            view: window,
            bubbles: true,
            cancelable: true
          });
          fileInput.dispatchEvent(event);
          console.log('Alternative click event dispatched');
        } catch (error) {
          console.error('Error with alternative click:', error);
        }
      }, 10);
    });

    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        fileInfo.textContent = `Selected: ${file.name} (${this.formatFileSize(file.size)})`;
        uploadForm.style.display = 'block';
      }
    });

    uploadForm.addEventListener('submit', (e) => {
      e.preventDefault();
      this.uploadFile();
    });

    document.getElementById('reset-view').addEventListener('click', () => {
      this.viewer.reset();
    });

    document.getElementById('toggle-wireframe').addEventListener('click', () => {
      this.toggleWireframe();
    });
  }

  async uploadFile() {
    const fileInput = document.getElementById('file-input');
    const uploadStatus = document.getElementById('upload-status');
    const progressBar = document.querySelector('.progress');
    
    if (!fileInput.files[0]) {
      this.showMessage('Please select a file', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('model', fileInput.files[0]);

    uploadStatus.style.display = 'block';
    progressBar.style.width = '0%';

    try {
      const xhr = new XMLHttpRequest();
      
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const percentComplete = (e.loaded / e.total) * 100;
          progressBar.style.width = percentComplete + '%';
        }
      });

      const response = await new Promise((resolve, reject) => {
        xhr.onreadystatechange = function() {
          if (xhr.readyState === 4) {
            if (xhr.status === 200) {
              resolve(JSON.parse(xhr.responseText));
            } else {
              reject(new Error(`Upload failed: ${xhr.statusText}`));
            }
          }
        };
        
        xhr.open('POST', '/api/upload');
        xhr.send(formData);
      });

      if (response.success) {
        this.showMessage('File uploaded successfully!', 'success');
        this.loadModelList();
        this.loadModel(response.url, fileInput.files[0].name);
        
        fileInput.value = '';
        document.getElementById('file-info').textContent = '';
        document.getElementById('upload-form').style.display = 'none';
      } else {
        throw new Error(response.error || 'Upload failed');
      }
    } catch (error) {
      console.error('Upload error:', error);
      this.showMessage(error.message, 'error');
    } finally {
      uploadStatus.style.display = 'none';
    }
  }

  async loadModelList() {
    try {
      const response = await fetch('/api/models');
      const models = await response.json();
      
      this.models = models;
      this.renderModelList();
    } catch (error) {
      console.error('Error loading models:', error);
      this.showMessage('Failed to load model list', 'error');
    }
  }

  renderModelList() {
    const modelList = document.getElementById('model-list');
    
    if (this.models.length === 0) {
      modelList.innerHTML = '<div class="no-models">No models uploaded yet</div>';
      return;
    }

    modelList.innerHTML = this.models.map(model => `
      <div class="model-item ${this.currentModel?.id === model.id ? 'active' : ''}" 
           data-model-id="${model.id}">
        <div class="model-info">
          <h4>${model.original_name}</h4>
          <p>Uploaded: ${new Date(model.upload_date).toLocaleDateString()}</p>
          <p>Size: ${this.formatFileSize(model.file_size)}</p>
        </div>
        <div class="model-actions">
          <button onclick="app.loadModelById(${model.id})" class="btn-load">Load</button>
          <button onclick="app.deleteModel(${model.id})" class="btn-delete">Delete</button>
        </div>
      </div>
    `).join('');
  }

  async loadModelById(id) {
    try {
      const model = this.models.find(m => m.id === id);
      if (!model) {
        throw new Error('Model not found');
      }

      this.currentModel = model;
      this.loadModel(`/uploads/${model.filename}`, model.original_name);
      this.renderModelList();
    } catch (error) {
      console.error('Error loading model:', error);
      this.showMessage('Failed to load model', 'error');
    }
  }

  loadModel(url, filename) {
    const extension = filename.substring(filename.lastIndexOf('.'));
    this.viewer.loadModel(url, extension);
    
    document.getElementById('current-model').textContent = filename;
  }

  async deleteModel(id) {
    if (!confirm('Are you sure you want to delete this model?')) {
      return;
    }

    try {
      const response = await fetch(`/api/models/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        this.showMessage('Model deleted successfully', 'success');
        this.loadModelList();
        
        if (this.currentModel?.id === id) {
          this.currentModel = null;
          this.viewer.reset();
          document.getElementById('current-model').textContent = 'None';
        }
      } else {
        throw new Error('Failed to delete model');
      }
    } catch (error) {
      console.error('Error deleting model:', error);
      this.showMessage('Failed to delete model', 'error');
    }
  }

  toggleWireframe() {
    if (!this.viewer.model) return;

    this.viewer.model.traverse((child) => {
      if (child.isMesh) {
        child.material.wireframe = !child.material.wireframe;
      }
    });
  }

  formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  showMessage(message, type = 'info') {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message message-${type}`;
    messageDiv.textContent = message;
    
    messageDiv.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 12px 20px;
      border-radius: 4px;
      color: white;
      font-weight: bold;
      z-index: 10000;
      max-width: 300px;
      word-wrap: break-word;
    `;

    switch (type) {
      case 'success':
        messageDiv.style.backgroundColor = '#4CAF50';
        break;
      case 'error':
        messageDiv.style.backgroundColor = '#f44336';
        break;
      default:
        messageDiv.style.backgroundColor = '#2196F3';
    }

    document.body.appendChild(messageDiv);

    setTimeout(() => {
      if (messageDiv.parentNode) {
        messageDiv.style.opacity = '0';
        messageDiv.style.transition = 'opacity 0.3s';
        setTimeout(() => {
          messageDiv.parentNode.removeChild(messageDiv);
        }, 300);
      }
    }, 3000);
  }
}

let app;
document.addEventListener('DOMContentLoaded', () => {
  // Check if THREE is loaded
  if (typeof THREE === 'undefined') {
    console.error('THREE.js is not loaded!');
    document.body.innerHTML = '<div style="color: red; padding: 20px; text-align: center;"><h2>Error: THREE.js failed to load</h2><p>Please check your internet connection and refresh the page.</p></div>';
    return;
  }
  
  console.log('THREE.js loaded successfully, version:', THREE.REVISION);
  app = new App();
});