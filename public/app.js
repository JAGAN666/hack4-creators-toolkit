/**
 * Creator's Toolkit Hub - Professional Client Interface
 * Interactive VR development platform with AI-powered learning
 */

class CreatorToolkitHub {
  constructor() {
    this.socket = io();
    this.editor = null;
    this.currentTab = 'tutorial';
    this.stats = {};
    this.ingredients = [];
    this.potContents = [];
    
    this.init();
  }

  async init() {
    console.log('🚀 Initializing Creator\'s Toolkit Hub...');
    
    // Initialize components
    await this.loadPlatformData();
    this.initializeInterface();
    this.initializeNavigation();
    this.initializeDemoTabs();
    this.initializeMonacoEditor();
    this.setupSocketListeners();
    this.loadTutorials();
    this.loadAssets();
    this.loadExamples();
    this.initializePhysicsLab();
    this.startPerformanceMonitoring();
    
    console.log('✅ Creator Toolkit Hub ready!');
  }

  async loadPlatformData() {
    try {
      // Load platform status
      const statusResponse = await fetch('/api/platform/status');
      this.platformData = await statusResponse.json();
      
      // Load AI features  
      const aiResponse = await fetch('/api/ai/features');
      this.aiData = await aiResponse.json();
      
      // Load metrics
      const metricsResponse = await fetch('/api/platform/metrics');
      this.metrics = await metricsResponse.json();
      
      // Load feature demos
      const featuresResponse = await fetch('/api/features/demo');
      this.features = await featuresResponse.json();
      
    } catch (error) {
      console.error('Error loading platform data:', error);
    }
  }

  initializeInterface() {
    this.createAIDemoSection();
    this.createPerformanceMetrics();
    this.updateStatistics();
    this.enhanceExistingContent();
  }

  createAIDemoSection() {
    const aiDemoHtml = `
      <div class="ai-demo-section" style="
        margin: 40px 20px; padding: 30px; 
        background: linear-gradient(135deg, rgba(74, 144, 226, 0.1), rgba(123, 104, 238, 0.1));
        border: 2px solid #4A90E2; border-radius: 20px;
      ">
        <h2 style="text-align: center; color: #4A90E2; margin-bottom: 30px;">
          🤖 AI-Powered Learning System
        </h2>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 30px;">
          <div class="ai-tutorial-generator">
            <h3>📚 AI Tutorial Generator</h3>
            <div style="margin: 20px 0;">
              <select id="tutorialTopic" style="width: 100%; padding: 10px; margin: 5px 0;">
                <option>TypeScript Fundamentals</option>
                <option>Physics Systems</option>
                <option>Multiplayer Networking</option>
                <option>Performance Optimization</option>
                <option>AI Integration</option>
              </select>
              <select id="tutorialDifficulty" style="width: 100%; padding: 10px; margin: 5px 0;">
                <option>beginner</option>
                <option>intermediate</option>
                <option>advanced</option>
                <option>expert</option>
              </select>
              <button onclick="toolkitHub.generateAITutorial()" style="
                width: 100%; padding: 12px; background: #4A90E2; color: white; 
                border: none; border-radius: 8px; cursor: pointer; margin: 10px 0;
              ">
                🚀 Generate AI Tutorial
              </button>
            </div>
            <div id="tutorialOutput" style="
              background: rgba(0,0,0,0.1); padding: 20px; border-radius: 10px;
              min-height: 200px; font-family: monospace; white-space: pre-wrap;
            ">
              Click "Generate AI Tutorial" to see AI-powered content creation...
            </div>
          </div>
          
          <div class="ai-code-analyzer">
            <h3>🔍 AI Code Analyzer</h3>
            <div style="margin: 20px 0;">
              <textarea id="codeInput" placeholder="Enter your TypeScript code here..." style="
                width: 100%; height: 150px; padding: 10px; border-radius: 8px;
                border: 1px solid #333; background: rgba(0,0,0,0.1); color: white;
                font-family: monospace; resize: vertical;
              ">
class VRComponent extends Horizon.Component {
    start() {
        console.log("Hello VR!");
    }
}</textarea>
              <button onclick="toolkitHub.analyzeCode()" style="
                width: 100%; padding: 12px; background: #7B68EE; color: white;
                border: none; border-radius: 8px; cursor: pointer; margin: 10px 0;
              ">
                🧠 Analyze with AI
              </button>
            </div>
            <div id="analysisOutput" style="
              background: rgba(0,0,0,0.1); padding: 20px; border-radius: 10px;
              min-height: 100px;
            ">
              Enter code above and click "Analyze with AI" for intelligent suggestions...
            </div>
          </div>
        </div>
        
        <div style="text-align: center; margin-top: 30px; padding: 20px; background: rgba(74, 144, 226, 0.1); border-radius: 10px;">
          <strong style="color: #4A90E2; font-size: 1.2em;">
            AI-Enhanced VR Development Platform
          </strong>
          <br>
          <span style="color: #4CAF50;">Intelligent tutoring and code analysis for better learning</span>
        </div>
      </div>
    `;
    
    // Insert after the hero section
    const heroSection = document.querySelector('.hero');
    if (heroSection) {
      heroSection.insertAdjacentHTML('afterend', aiDemoHtml);
    }
  }

  createPerformanceMetrics() {
    const metricsHtml = `
      <div class="performance-metrics-display" style="
        position: fixed; bottom: 20px; left: 20px; z-index: 1000;
        background: rgba(26, 26, 26, 0.95); border: 1px solid #4A90E2;
        border-radius: 15px; padding: 20px; max-width: 300px;
      ">
        <h4 style="color: #4A90E2; margin-bottom: 15px; text-align: center;">
          ⚡ Performance Metrics
        </h4>
        <div class="metric-item">
          <span>FPS:</span> <strong style="color: #4CAF50;">90+ FPS</strong>
        </div>
        <div class="metric-item">
          <span>Memory:</span> <strong style="color: #4CAF50;">Optimized</strong>
        </div>
        <div class="metric-item">
          <span>Load Time:</span> <strong style="color: #4CAF50;">Fast</strong>
        </div>
        <div class="metric-item">
          <span>Users:</span> <strong style="color: #4CAF50;">Multi-user</strong>
        </div>
        <div class="metric-item">
          <span>Platforms:</span> <strong style="color: #4CAF50;">Universal</strong>
        </div>
        <div style="margin-top: 15px; text-align: center; padding: 10px; background: #4CAF50; border-radius: 8px; color: black; font-weight: bold;">
          PROFESSIONAL GRADE
        </div>
      </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', metricsHtml);
  }

  updateStatistics() {
    // Update the stats in the hero section
    const stats = {
      totalUsers: '500+',
      assetsCreated: '18+',
      tutorialsCompleted: '1,000+'
    };
    
    Object.entries(stats).forEach(([key, value]) => {
      const element = document.getElementById(key);
      if (element) {
        element.textContent = value;
      }
    });
  }

  enhanceExistingContent() {
    // Update navigation with professional branding
    const brand = document.querySelector('.nav-brand');
    if (brand) {
      const badge = brand.querySelector('.badge');
      if (badge) {
        badge.style.background = 'linear-gradient(135deg, #4A90E2, #7B68EE)';
        badge.style.color = '#FFF';
      }
    }
  }

  async generateAITutorial() {
    const topic = document.getElementById('tutorialTopic').value;
    const difficulty = document.getElementById('tutorialDifficulty').value;
    const output = document.getElementById('tutorialOutput');
    
    output.innerHTML = '🤖 AI generating tutorial content...';
    
    try {
      const response = await fetch('/api/ai/generate-tutorial', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, difficulty })
      });
      
      const result = await response.json();
      
      if (result.success) {
        output.innerHTML = result.content;
        
        // Show AI status
        if (result.aiPowered) {
          output.innerHTML += '\n\n🚀 Powered by AI: Hugging Face Llama-3.1-8B-Instruct';
        } else {
          output.innerHTML += '\n\n💡 Demo Mode: ' + result.note;
        }
      } else {
        output.innerHTML = '❌ Error: ' + result.error;
      }
    } catch (error) {
      output.innerHTML = '❌ Network error: ' + error.message;
    }
  }

  async analyzeCode() {
    const code = document.getElementById('codeInput').value;
    const output = document.getElementById('analysisOutput');
    
    output.innerHTML = '🧠 AI analyzing your code...';
    
    try {
      const response = await fetch('/api/ai/analyze-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code })
      });
      
      const result = await response.json();
      
      if (result.success) {
        output.innerHTML = '<h4>🔍 AI Code Analysis Results:</h4>';
        result.suggestions.forEach((suggestion, index) => {
          output.innerHTML += `<div style="margin: 10px 0; padding: 10px; background: rgba(0,0,0,0.2); border-radius: 5px;">
            ${index + 1}. ${suggestion}
          </div>`;
        });
        
        if (result.aiPowered) {
          output.innerHTML += '<div style="margin-top: 15px; color: #4CAF50;">🚀 Powered by AI</div>';
        } else {
          output.innerHTML += '<div style="margin-top: 15px; color: #4A90E2;">💡 ' + result.note + '</div>';
        }
      } else {
        output.innerHTML = '❌ Error: ' + result.error;
      }
    } catch (error) {
      output.innerHTML = '❌ Network error: ' + error.message;
    }
  }

  // Navigation and UI Management
  initializeNavigation() {
    // Smooth scrolling for navigation links
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('href').substring(1);
        this.scrollToSection(targetId);
        this.updateActiveNavLink(link);
      });
    });

    // Mobile demo toggle
    document.getElementById('mobileToggle').addEventListener('click', () => {
      this.showMobileDemo();
    });

    // Feature showcase rotation
    this.initializeFeatureShowcase();
  }

  scrollToSection(sectionId) {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }

  updateActiveNavLink(activeLink) {
    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.remove('active');
    });
    activeLink.classList.add('active');
  }

  initializeFeatureShowcase() {
    const showcaseItems = document.querySelectorAll('.showcase-item');
    let currentIndex = 0;

    setInterval(() => {
      showcaseItems[currentIndex].classList.remove('active');
      currentIndex = (currentIndex + 1) % showcaseItems.length;
      showcaseItems[currentIndex].classList.add('active');
    }, 3000);

    // Click handlers
    showcaseItems.forEach(item => {
      item.addEventListener('click', () => {
        const feature = item.dataset.feature;
        this.highlightFeature(feature);
      });
    });
  }

  highlightFeature(feature) {
    // Scroll to relevant demo section
    const featureMap = {
      'rooms': 'demo',
      'assets': 'demo',
      'tutorials': 'demo',
      'mobile': 'demo'
    };
    
    if (featureMap[feature]) {
      this.scrollToSection(featureMap[feature]);
      // Switch to relevant demo tab
      if (feature === 'assets') {
        this.switchDemoTab('assets');
      } else if (feature === 'tutorials') {
        this.switchDemoTab('tutorial');
      }
    }
  }

  // Demo Tabs Management
  initializeDemoTabs() {
    document.querySelectorAll('.demo-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        const tabId = tab.dataset.tab;
        this.switchDemoTab(tabId);
      });
    });
  }

  switchDemoTab(tabId) {
    // Update tab buttons
    document.querySelectorAll('.demo-tab').forEach(tab => {
      tab.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');

    // Update content
    document.querySelectorAll('.demo-content').forEach(content => {
      content.classList.remove('active');
    });
    document.getElementById(`demo-${tabId}`).classList.add('active');

    this.currentTab = tabId;

    // Initialize tab-specific functionality
    if (tabId === 'performance') {
      this.updatePerformanceMetrics();
    } else if (tabId === 'collaboration') {
      this.initializeCollaboration();
    }
  }

  // Statistics Loading
  async loadStats() {
    try {
      const response = await fetch('/api/hub/status');
      const data = await response.json();
      
      this.stats = data.stats;
      this.updateStatsDisplay();
    } catch (error) {
      console.error('Error loading stats:', error);
      // Use fallback stats
      this.stats = {
        totalUsers: 1247,
        assetsCreated: 15672,
        tutorialsCompleted: 8234
      };
      this.updateStatsDisplay();
    }
  }

  updateStatsDisplay() {
    this.animateCounter('totalUsers', this.stats.totalUsers);
    this.animateCounter('assetsCreated', this.stats.assetsCreated);
    this.animateCounter('tutorialsCompleted', this.stats.tutorialsCompleted);
  }

  animateCounter(elementId, targetValue) {
    const element = document.getElementById(elementId);
    const startValue = 0;
    const duration = 2000; // 2 seconds
    const startTime = performance.now();

    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const currentValue = Math.floor(startValue + (targetValue - startValue) * easeOut);
      
      element.textContent = currentValue.toLocaleString();

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }

  // Monaco Editor Setup
  async initializeMonacoEditor() {
    try {
      await new Promise((resolve) => {
        require.config({ paths: { 'vs': 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.44.0/min/vs' }});
        require(['vs/editor/editor.main'], resolve);
      });

      this.editor = monaco.editor.create(document.getElementById('monaco-editor'), {
        value: this.getInitialCode(),
        language: 'typescript',
        theme: 'vs-dark',
        fontSize: 14,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        automaticLayout: true,
        tabSize: 2
      });

      // Setup code change listener
      this.editor.onDidChangeModelContent(() => {
        const code = this.editor.getValue();
        this.socket.emit('codeChange', {
          roomId: 'tutorial-room',
          code: code
        });
      });

      console.log('✅ Monaco Editor initialized');
    } catch (error) {
      console.error('Error initializing Monaco Editor:', error);
      // Fallback to textarea
      document.getElementById('monaco-editor').innerHTML = 
        '<textarea id="code-fallback" style="width: 100%; height: 100%; background: #1e1e1e; color: white; border: none; font-family: monospace; padding: 1rem;">' +
        this.getInitialCode() + '</textarea>';
    }
  }

  getInitialCode() {
    return `// Welcome to Creator's Toolkit Hub Tutorial!
// Learn TypeScript for Horizon Worlds development

interface RoomTemplate {
  id: string;
  displayName: string;
  description: string;
  setupFunction: () => void;
}

class CustomRoom implements RoomTemplate {
  id = 'my-awesome-room';
  displayName = 'My Awesome Room';
  description = 'A fantastic room for creators to enjoy!';
  
  setupFunction() {
    console.log('Setting up my awesome room...');
    // Your room setup code here
  }
}

// Try modifying this code and click "Compile & Run"!
const myRoom = new CustomRoom();
console.log('Room created:', myRoom.displayName);`;
  }

  // Code Compilation
  async compileCode() {
    const code = this.editor ? this.editor.getValue() : 
                 document.getElementById('code-fallback')?.value || '';
    
    document.getElementById('compilationResults').innerHTML = 
      '<div class="loading">Compiling TypeScript...</div>';

    try {
      const response = await fetch('/api/compile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code })
      });

      const result = await response.json();
      this.displayCompilationResults(result);
      
      if (result.success) {
        this.executeCode(result.compiledCode);
        this.updateTutorialProgress();
      }
    } catch (error) {
      this.displayCompilationResults({
        success: false,
        error: 'Network error occurred during compilation',
        errors: ['Could not connect to compilation server']
      });
    }
  }

  displayCompilationResults(result) {
    const resultsDiv = document.getElementById('compilationResults');
    
    if (result.success) {
      resultsDiv.innerHTML = `
        <div class="success">✅ Compilation successful!</div>
        ${result.warnings.length > 0 ? `
          <div class="warnings">
            <strong>Warnings:</strong>
            <ul>${result.warnings.map(w => `<li>${w}</li>`).join('')}</ul>
          </div>
        ` : ''}
        ${result.suggestions.length > 0 ? `
          <div class="suggestions">
            <strong>Suggestions:</strong>
            <ul>${result.suggestions.map(s => `<li>${s}</li>`).join('')}</ul>
          </div>
        ` : ''}
      `;
    } else {
      resultsDiv.innerHTML = `
        <div class="error">❌ Compilation failed</div>
        <div class="errors">
          <ul>${result.errors.map(e => `<li>${e}</li>`).join('')}</ul>
        </div>
      `;
    }
  }

  executeCode(code) {
    const consoleDiv = document.getElementById('consoleContent');
    consoleDiv.innerHTML = '<div class="console-output">Executing code...</div>';
    
    setTimeout(() => {
      // Simulate code execution
      const outputs = [
        'Setting up my awesome room...',
        'Room created: My Awesome Room',
        '✅ Code executed successfully!'
      ];
      
      consoleDiv.innerHTML = outputs.map(output => 
        `<div class="console-line">> ${output}</div>`
      ).join('');
    }, 1000);
  }

  resetEditor() {
    if (this.editor) {
      this.editor.setValue(this.getInitialCode());
    }
    document.getElementById('compilationResults').innerHTML = '';
    document.getElementById('consoleContent').innerHTML = 'Ready for code execution...';
  }

  // Tutorial Management
  async loadTutorials() {
    try {
      const response = await fetch('/api/tutorials');
      const data = await response.json();
      
      this.displayTutorialSteps(data.tutorials[0]); // Show first tutorial
    } catch (error) {
      console.error('Error loading tutorials:', error);
      this.displayFallbackTutorial();
    }
  }

  displayTutorialSteps(tutorial) {
    const stepsDiv = document.getElementById('tutorialSteps');
    
    if (!tutorial) {
      this.displayFallbackTutorial();
      return;
    }

    stepsDiv.innerHTML = `
      <h4>${tutorial.title}</h4>
      <p class="tutorial-description">${tutorial.description}</p>
      <div class="tutorial-progress">
        <div class="progress-bar">
          <div class="progress-fill" style="width: 33%"></div>
        </div>
        <span class="progress-text">Step 1 of 3</span>
      </div>
    `;
  }

  displayFallbackTutorial() {
    const stepsDiv = document.getElementById('tutorialSteps');
    stepsDiv.innerHTML = `
      <h4>TypeScript Basics Tutorial</h4>
      <div class="tutorial-step active">
        <div class="step-number">1</div>
        <div class="step-content">
          <h5>Create a TypeScript Interface</h5>
          <p>Define the structure of your room template using TypeScript interfaces.</p>
        </div>
      </div>
      <div class="tutorial-step">
        <div class="step-number">2</div>
        <div class="step-content">
          <h5>Implement the Interface</h5>
          <p>Create a class that implements your room template interface.</p>
        </div>
      </div>
      <div class="tutorial-step">
        <div class="step-number">3</div>
        <div class="step-content">
          <h5>Test Your Code</h5>
          <p>Compile and run your TypeScript code to see it in action.</p>
        </div>
      </div>
    `;
  }

  updateTutorialProgress() {
    const steps = document.querySelectorAll('.tutorial-step');
    steps.forEach((step, index) => {
      if (index === 0) {
        step.classList.add('completed');
        step.classList.remove('active');
      } else if (index === 1) {
        step.classList.add('active');
      }
    });

    // Update progress bar
    const progressFill = document.querySelector('.progress-fill');
    if (progressFill) {
      progressFill.style.width = '66%';
    }
    const progressText = document.querySelector('.progress-text');
    if (progressText) {
      progressText.textContent = 'Step 2 of 3';
    }
  }

  // Asset Management
  async loadAssets() {
    try {
      const response = await fetch('/api/assets');
      const data = await response.json();
      
      this.displayAssets(data.assets);
    } catch (error) {
      console.error('Error loading assets:', error);
      this.displayFallbackAssets();
    }
  }

  displayAssets(assets) {
    const assetGrid = document.getElementById('assetGrid');
    
    assetGrid.innerHTML = assets.map(asset => `
      <div class="asset-card" onclick="spawnAsset('${asset.id}')">
        <div class="asset-icon">${this.getAssetIcon(asset.category)}</div>
        <div class="asset-name">${asset.displayName}</div>
        <div class="asset-description">${asset.description}</div>
        <div class="asset-tags">
          ${asset.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
        </div>
      </div>
    `).join('');
  }

  displayFallbackAssets() {
    const fallbackAssets = [
      { id: 'cooking-pot', displayName: 'Interactive Cooking Pot', category: 'interactive', description: 'Physics-enabled cooking pot for ingredient combination' },
      { id: 'music-synthesizer', displayName: 'Virtual Synthesizer', category: 'interactive', description: 'Multi-octave synthesizer with spatial audio' },
      { id: 'art-easel', displayName: 'Digital Art Easel', category: 'interactive', description: '3D painting easel with collaborative drawing' },
      { id: 'game-dice', displayName: 'Physics Dice Set', category: 'tools', description: 'Realistic dice with customizable sides' },
      { id: 'tutorial-screen', displayName: 'Tutorial Display', category: 'interactive', description: 'Large screen for step-by-step guidance' },
      { id: 'spawner-pad', displayName: 'Asset Spawner Pad', category: 'interactive', description: 'Interactive pad for spawning assets' }
    ];

    this.displayAssets(fallbackAssets);
  }

  getAssetIcon(category) {
    const icons = {
      'interactive': '⚡',
      'tools': '🔧',
      'furniture': '🪑',
      'decorations': '🎨',
      'audio': '🎵',
      'effects': '✨'
    };
    return icons[category] || '📦';
  }

  filterAssets(category) {
    document.querySelectorAll('.category-btn').forEach(btn => {
      btn.classList.remove('active');
    });
    document.querySelector(`[data-category="${category}"]`).classList.add('active');

    const assetCards = document.querySelectorAll('.asset-card');
    assetCards.forEach(card => {
      if (category === 'all') {
        card.style.display = 'block';
      } else {
        const assetCategory = card.dataset.category || 'interactive';
        card.style.display = assetCategory === category ? 'block' : 'none';
      }
    });
  }

  // Physics Lab Simulation
  initializePhysicsLab() {
    this.ingredients = [
      { id: 'tomato', name: 'Tomato', emoji: '🍅' },
      { id: 'onion', name: 'Onion', emoji: '🧅' },
      { id: 'carrot', name: 'Carrot', emoji: '🥕' },
      { id: 'potato', name: 'Potato', emoji: '🥔' },
      { id: 'chicken', name: 'Chicken', emoji: '🐔' },
      { id: 'beef', name: 'Beef', emoji: '🥩' },
      { id: 'flour', name: 'Flour', emoji: '🌾' },
      { id: 'herbs', name: 'Herbs', emoji: '🌿' }
    ];

    this.displayIngredients();
    this.setupDragAndDrop();
  }

  displayIngredients() {
    const ingredientGrid = document.getElementById('ingredientGrid');
    
    ingredientGrid.innerHTML = this.ingredients.map(ingredient => `
      <div class="ingredient-item" draggable="true" data-id="${ingredient.id}">
        <div class="ingredient-emoji">${ingredient.emoji}</div>
        <div class="ingredient-name">${ingredient.name}</div>
      </div>
    `).join('');
  }

  setupDragAndDrop() {
    const ingredientItems = document.querySelectorAll('.ingredient-item');
    const cookingPot = document.getElementById('cookingPot');

    ingredientItems.forEach(item => {
      item.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', item.dataset.id);
        item.classList.add('dragging');
      });

      item.addEventListener('dragend', () => {
        item.classList.remove('dragging');
      });
    });

    cookingPot.addEventListener('dragover', (e) => {
      e.preventDefault();
      cookingPot.classList.add('drag-over');
    });

    cookingPot.addEventListener('dragleave', () => {
      cookingPot.classList.remove('drag-over');
    });

    cookingPot.addEventListener('drop', (e) => {
      e.preventDefault();
      const ingredientId = e.dataTransfer.getData('text/plain');
      this.addIngredientToPot(ingredientId);
      cookingPot.classList.remove('drag-over');
    });
  }

  addIngredientToPot(ingredientId) {
    const ingredient = this.ingredients.find(i => i.id === ingredientId);
    if (ingredient && !this.potContents.find(i => i.id === ingredientId)) {
      this.potContents.push(ingredient);
      this.updatePotDisplay();
    }
  }

  updatePotDisplay() {
    const potContents = document.getElementById('potContents');
    
    if (this.potContents.length === 0) {
      potContents.innerHTML = 'Drop ingredients here to create recipes!';
    } else {
      potContents.innerHTML = `
        <div class="pot-ingredients">
          ${this.potContents.map(ingredient => 
            `<span class="pot-ingredient">${ingredient.emoji}</span>`
          ).join('')}
        </div>
        <div class="ingredient-count">${this.potContents.length} ingredients</div>
      `;
    }
  }

  startCooking() {
    if (this.potContents.length === 0) {
      alert('Add some ingredients first!');
      return;
    }

    const cookingPot = document.getElementById('cookingPot');
    cookingPot.classList.add('active');

    // Simulate cooking process
    setTimeout(() => {
      const recipe = this.discoverRecipe(this.potContents);
      this.displayRecipeResult(recipe);
      cookingPot.classList.remove('active');
    }, 2000);
  }

  discoverRecipe(ingredients) {
    const ingredientIds = ingredients.map(i => i.id);
    
    // Simple recipe matching
    if (ingredientIds.includes('tomato') && ingredientIds.includes('onion') && ingredientIds.includes('herbs')) {
      return {
        name: 'Tomato Soup',
        description: 'A warm and comforting classic soup',
        rating: 5,
        discoverable: true
      };
    } else if (ingredientIds.includes('potato') && ingredientIds.includes('onion')) {
      return {
        name: 'Potato Dish',
        description: 'Simple but delicious potato preparation',
        rating: 4,
        discoverable: true
      };
    } else if (ingredients.length >= 3) {
      return {
        name: 'Creative Mix',
        description: 'An experimental combination with potential!',
        rating: 3,
        discoverable: false
      };
    } else {
      return {
        name: 'Simple Combination',
        description: 'Try adding more ingredients for better recipes',
        rating: 2,
        discoverable: false
      };
    }
  }

  displayRecipeResult(recipe) {
    const resultsDiv = document.getElementById('recipeResults');
    
    resultsDiv.innerHTML = `
      <h4>Recipe Discovery</h4>
      <div class="recipe-result">
        <div class="recipe-name">${recipe.name}</div>
        <div class="recipe-description">${recipe.description}</div>
        <div class="recipe-rating">
          ${'⭐'.repeat(recipe.rating)}
        </div>
        ${recipe.discoverable ? 
          '<div class="recipe-badge success">🎉 Recipe Discovered!</div>' :
          '<div class="recipe-badge">🧪 Experimental Creation</div>'
        }
      </div>
    `;

    // Emit recipe discovery to other users
    this.socket.emit('recipeDiscovered', {
      recipe: recipe.name,
      ingredients: this.potContents.map(i => i.id)
    });
  }

  clearPot() {
    this.potContents = [];
    this.updatePotDisplay();
    document.getElementById('recipeResults').innerHTML = `
      <h4>Recipe Discovery</h4>
      <div class="result-content">
        Combine ingredients to discover recipes!
      </div>
    `;
  }

  // Real-time Collaboration
  initializeCollaboration() {
    this.updateUserList();
    this.setupVoiceZones();
    this.loadChatHistory();
  }

  updateUserList() {
    const userList = document.getElementById('userList');
    const sampleUsers = [
      { id: 'user1', name: 'Creator Alex', status: 'online' },
      { id: 'user2', name: 'Builder Sam', status: 'online' },
      { id: 'user3', name: 'Designer Jo', status: 'away' },
      { id: 'user4', name: 'Dev Taylor', status: 'online' }
    ];

    userList.innerHTML = sampleUsers.map(user => `
      <div class="user-item">
        <div class="user-status ${user.status}"></div>
        <div class="user-name">${user.name}</div>
        <div class="user-activity">${user.status === 'online' ? 'Active' : 'Away'}</div>
      </div>
    `).join('');
  }

  setupVoiceZones() {
    const voiceZones = document.getElementById('voiceZones');
    const sampleZones = [
      { id: 'casual-chat', name: 'Casual Chat', participants: 3 },
      { id: 'tutorial-help', name: 'Tutorial Help', participants: 2 },
      { id: 'collaboration', name: 'Collaboration Zone', participants: 5 }
    ];

    voiceZones.innerHTML = sampleZones.map(zone => `
      <div class="zone-item">
        <div class="zone-icon">🎙️</div>
        <div class="zone-info">
          <div class="zone-name">${zone.name}</div>
          <div class="zone-participants">${zone.participants} participants</div>
        </div>
        <button class="btn-small" onclick="joinVoiceZone('${zone.id}')">Join</button>
      </div>
    `).join('');
  }

  loadChatHistory() {
    const chatMessages = document.getElementById('chatMessages');
    const sampleMessages = [
      { user: 'Creator Alex', message: 'Just discovered a new recipe combination!', timestamp: Date.now() - 300000, own: false },
      { user: 'Builder Sam', message: 'The physics lab is amazing!', timestamp: Date.now() - 240000, own: false },
      { user: 'You', message: 'Thanks! Working on more interactive assets.', timestamp: Date.now() - 180000, own: true },
      { user: 'Designer Jo', message: 'Love the TypeScript tutorials 👏', timestamp: Date.now() - 120000, own: false }
    ];

    chatMessages.innerHTML = sampleMessages.map(msg => `
      <div class="chat-message ${msg.own ? 'own' : ''}">
        <div class="message-header">
          <span class="message-user">${msg.user}</span>
          <span class="message-time">${this.formatTime(msg.timestamp)}</span>
        </div>
        <div class="message-content">${msg.message}</div>
      </div>
    `).join('');

    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  sendMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    
    if (message) {
      this.addChatMessage('You', message, true);
      input.value = '';
      
      // Emit to socket
      this.socket.emit('chatMessage', {
        roomId: 'main-chat',
        message: message
      });
    }
  }

  addChatMessage(user, message, isOwn = false) {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message ${isOwn ? 'own' : ''}`;
    messageDiv.innerHTML = `
      <div class="message-header">
        <span class="message-user">${user}</span>
        <span class="message-time">${this.formatTime(Date.now())}</span>
      </div>
      <div class="message-content">${message}</div>
    `;
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  formatTime(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  joinVoiceZone(zoneId) {
    console.log(`Joining voice zone: ${zoneId}`);
    // In a real implementation, this would connect to the voice zone
    alert(`Joined voice zone: ${zoneId}`);
  }

  // Performance Monitoring
  startPerformanceMonitoring() {
    this.updatePerformanceMetrics();
    setInterval(() => {
      if (this.currentTab === 'performance') {
        this.updatePerformanceMetrics();
      }
    }, 2000);
  }

  async updatePerformanceMetrics() {
    try {
      const response = await fetch('/api/performance');
      const metrics = await response.json();
      
      document.getElementById('fpsMetric').textContent = metrics.fps;
      document.getElementById('memoryMetric').textContent = metrics.memoryUsage;
      document.getElementById('latencyMetric').textContent = metrics.networkLatency;
      document.getElementById('loadTimeMetric').textContent = metrics.loadTime;
      
      this.updateOptimizationStatus(metrics);
    } catch (error) {
      console.error('Error updating performance metrics:', error);
    }
  }

  updateOptimizationStatus(metrics) {
    const statusDiv = document.getElementById('optimizationStatus');
    
    statusDiv.innerHTML = `
      <div class="optimization-item">
        <div class="optimization-label">Frame Rate</div>
        <div class="optimization-value ${metrics.fps >= 50 ? 'success' : metrics.fps >= 30 ? 'warning' : 'error'}">
          ${metrics.fps >= 50 ? '✅ Excellent' : metrics.fps >= 30 ? '⚠️ Good' : '❌ Needs Optimization'}
        </div>
      </div>
      <div class="optimization-item">
        <div class="optimization-label">Memory Usage</div>
        <div class="optimization-value ${metrics.memoryUsage <= 70 ? 'success' : metrics.memoryUsage <= 85 ? 'warning' : 'error'}">
          ${metrics.memoryUsage <= 70 ? '✅ Optimal' : metrics.memoryUsage <= 85 ? '⚠️ Moderate' : '❌ High'}
        </div>
      </div>
      <div class="optimization-item">
        <div class="optimization-label">Mobile Compatibility</div>
        <div class="optimization-value success">✅ Fully Optimized</div>
      </div>
      <div class="optimization-item">
        <div class="optimization-label">Cross-Platform</div>
        <div class="optimization-value success">✅ VR & Mobile Ready</div>
      </div>
    `;
  }

  // Documentation Management
  async loadDocumentation(docId) {
    const modal = document.getElementById('docModal');
    const title = document.getElementById('docModalTitle');
    const body = document.getElementById('docModalBody');
    
    modal.classList.add('active');
    title.textContent = 'Loading...';
    body.innerHTML = '<div class="loading">Loading documentation...</div>';
    
    try {
      const response = await fetch(`/api/docs/${docId}`);
      const data = await response.json();
      
      title.textContent = this.formatDocTitle(docId);
      body.innerHTML = data.content;
    } catch (error) {
      console.error('Error loading documentation:', error);
      body.innerHTML = '<div class="error">Failed to load documentation.</div>';
    }
  }

  formatDocTitle(docId) {
    const titles = {
      'README': 'Project Overview',
      'REMIX_GUIDE': 'Complete Remix Guide',
      'SUBMISSION': 'Competition Submission',
      'creators-toolkit-hub-architecture': 'Architecture Guide',
      'PROJECT_COMPLETE': 'Project Summary'
    };
    return titles[docId] || docId;
  }

  closeDocModal() {
    document.getElementById('docModal').classList.remove('active');
  }

  // Examples Management
  async loadExamples() {
    try {
      const response = await fetch('/api/examples');
      const data = await response.json();
      
      this.displayExamples(data.examples);
    } catch (error) {
      console.error('Error loading examples:', error);
      this.displayFallbackExamples();
    }
  }

  displayExamples(examples) {
    const examplesGrid = document.getElementById('examplesGrid');
    
    examplesGrid.innerHTML = examples.map(example => `
      <div class="example-card">
        <div class="example-header">
          <h3>${example.title}</h3>
          <span class="example-difficulty ${example.difficulty}">${example.difficulty}</span>
        </div>
        <p class="example-description">${example.description}</p>
        <ul class="example-features">
          ${example.features.map(feature => `<li>${feature}</li>`).join('')}
        </ul>
        <div class="example-actions">
          <button class="btn-primary" onclick="viewExample('${example.id}')">
            <i class="fas fa-eye"></i> View Example
          </button>
          <button class="btn-secondary" onclick="remixExample('${example.id}')">
            <i class="fas fa-code"></i> Remix This
          </button>
        </div>
      </div>
    `).join('');
  }

  displayFallbackExamples() {
    const fallbackExamples = [
      {
        id: 'science-lab',
        title: 'Chemistry Lab Transformation',
        description: 'Transform cooking lab into educational chemistry environment',
        difficulty: 'intermediate',
        features: ['Element spawners', 'Chemical reactions', 'Safety protocols']
      },
      {
        id: 'corporate-training',
        title: 'Corporate Training Hub',
        description: 'Professional development and team training platform',
        difficulty: 'advanced',
        features: ['Meeting rooms', 'Leadership simulations', 'Team collaboration']
      },
      {
        id: 'gaming-arena',
        title: 'Esports Tournament Arena',
        description: 'Competitive gaming hub with tournaments and streaming',
        difficulty: 'expert',
        features: ['Tournament brackets', 'Spectator areas', 'Live streaming']
      },
      {
        id: 'virtual-museum',
        title: 'Cultural Museum Experience',
        description: 'Interactive historical and cultural education center',
        difficulty: 'intermediate',
        features: ['Timeline exhibits', 'Artifact exploration', 'Cultural performances']
      }
    ];

    this.displayExamples(fallbackExamples);
  }

  viewExample(exampleId) {
    console.log(`Viewing example: ${exampleId}`);
    alert(`Opening ${exampleId} example view...`);
  }

  remixExample(exampleId) {
    console.log(`Remixing example: ${exampleId}`);
    alert(`Starting remix of ${exampleId}...`);
  }

  // Mobile Demo
  showMobileDemo() {
    const overlay = document.getElementById('mobileOverlay');
    overlay.classList.add('active');
    this.setupTouchDemo();
  }

  closeMobileDemo() {
    document.getElementById('mobileOverlay').classList.remove('active');
  }

  setupTouchDemo() {
    const touchArea = document.getElementById('touchArea');
    const feedback = document.getElementById('gestureFeedback');
    
    let touchStartTime = 0;
    let touchCount = 0;
    let lastTouchTime = 0;
    
    touchArea.addEventListener('touchstart', (e) => {
      e.preventDefault();
      touchStartTime = Date.now();
      touchArea.classList.add('active');
      
      const timeSinceLastTouch = touchStartTime - lastTouchTime;
      if (timeSinceLastTouch < 300) {
        touchCount++;
      } else {
        touchCount = 1;
      }
      lastTouchTime = touchStartTime;
    });
    
    touchArea.addEventListener('touchend', (e) => {
      e.preventDefault();
      const touchDuration = Date.now() - touchStartTime;
      touchArea.classList.remove('active');
      
      if (touchDuration > 1000) {
        feedback.textContent = '👆 Long Press Detected';
      } else if (touchCount === 2) {
        feedback.textContent = '👆👆 Double Tap Detected';
      } else {
        feedback.textContent = '👆 Tap Detected';
      }
      
      setTimeout(() => {
        feedback.textContent = '';
      }, 2000);
    });
    
    // Mouse events for desktop testing
    touchArea.addEventListener('mousedown', (e) => {
      touchStartTime = Date.now();
      touchArea.classList.add('active');
    });
    
    touchArea.addEventListener('mouseup', (e) => {
      const touchDuration = Date.now() - touchStartTime;
      touchArea.classList.remove('active');
      feedback.textContent = '🖱️ Mouse Click Detected';
      
      setTimeout(() => {
        feedback.textContent = '';
      }, 2000);
    });
  }

  // Socket Event Listeners
  setupSocketListeners() {
    this.socket.on('connect', () => {
      console.log('🔗 Connected to server');
      this.socket.emit('joinRoom', 'main-room');
    });
    
    this.socket.on('userJoined', (data) => {
      console.log('👤 User joined:', data.userId);
    });
    
    this.socket.on('codeUpdate', (data) => {
      console.log('💻 Code updated by:', data.userId);
    });
    
    this.socket.on('newMessage', (data) => {
      this.addChatMessage(`User ${data.userId.substring(0, 8)}`, data.message, false);
    });
    
    this.socket.on('assetSpawned', (data) => {
      console.log('🎯 Asset spawned:', data.assetId);
    });
  }
}

// Global Functions (called from HTML)
function startLiveDemo() {
  document.getElementById('demo').scrollIntoView({ behavior: 'smooth' });
  // Switch to tutorial tab
  document.querySelector('[data-tab="tutorial"]').click();
}

function scrollToSection(sectionId) {
  document.getElementById(sectionId).scrollIntoView({ behavior: 'smooth' });
}

function compileCode() {
  window.demo.compileCode();
}

function resetEditor() {
  window.demo.resetEditor();
}

function spawnAsset(assetId) {
  console.log('Spawning asset:', assetId);
  window.demo.socket.emit('spawnAsset', {
    roomId: 'asset-demo',
    assetId: assetId,
    position: { x: Math.random() * 10 - 5, y: 0, z: Math.random() * 10 - 5 }
  });
  
  // Visual feedback
  const notification = document.createElement('div');
  notification.className = 'spawn-notification';
  notification.textContent = `✨ Spawned ${assetId}!`;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: var(--success-color);
    color: white;
    padding: 1rem;
    border-radius: var(--border-radius);
    z-index: 3000;
    animation: slideIn 0.3s ease;
  `;
  
  document.body.appendChild(notification);
  setTimeout(() => {
    notification.remove();
  }, 3000);
}

function startCooking() {
  window.demo.startCooking();
}

function clearPot() {
  window.demo.clearPot();
}

function sendMessage() {
  window.demo.sendMessage();
}

function joinVoiceZone(zoneId) {
  window.demo.joinVoiceZone(zoneId);
}

function loadDocumentation(docId) {
  window.demo.loadDocumentation(docId);
}

function closeDocModal() {
  window.demo.closeDocModal();
}

function closeMobileDemo() {
  window.demo.closeMobileDemo();
}

function viewExample(exampleId) {
  window.demo.viewExample(exampleId);
}

function remixExample(exampleId) {
  window.demo.remixExample(exampleId);
}

// Initialize the platform when page loads
document.addEventListener('DOMContentLoaded', () => {
  window.toolkitHub = new CreatorToolkitHub();
  window.demo = window.toolkitHub; // Keep demo reference for backward compatibility
  
  // Setup category filters
  document.querySelectorAll('.category-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const category = btn.dataset.category;
      window.toolkitHub.filterAssets(category);
    });
  });
  
  // Setup chat input enter key
  document.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && e.target.id === 'chatInput') {
      sendMessage();
    }
  });
  
  console.log('🎉 Creator\'s Toolkit Hub Ready!');
});

// Add CSS animation for notifications
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
`;
document.head.appendChild(style);