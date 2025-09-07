/**
 * AI-Powered Learning System for Horizon Worlds
 * Integration with Hugging Face APIs for intelligent tutoring
 * Designed to dominate the Tutorial Mini-Challenge
 */

import Horizon, { Tutorial, TutorialStep, AIResponse } from '../types/horizon-api.js';
import { InferenceClient } from '@huggingface/inference';

export class AITutoringTerminal extends Horizon.UIComponent {
  // AI Configuration
  private inferenceClient: InferenceClient;
  private readonly aiModel = "microsoft/CodeBERT-base";
  private readonly chatModel = "meta-llama/Llama-3.1-8B-Instruct";
  
  // Learning State
  private currentTutorial: Tutorial | null = null;
  private currentStep: number = 0;
  private userCode: string = "";
  private learningHistory: LearningSession[] = [];
  private personalizedHints: string[] = [];
  
  // UI Components
  private codeEditor: CodeEditor | null = null;
  private outputPanel: OutputPanel | null = null;
  private aiChatPanel: AIChatPanel | null = null;
  private progressDisplay: ProgressDisplay | null = null;
  
  // Performance Tracking
  private sessionStartTime: number = 0;
  private mistakeCount: number = 0;
  private hintsUsed: number = 0;
  private codeExecutions: number = 0;

  start(): void {
    this.initializeAI();
    this.setupLearningEnvironment();
    this.loadPersonalizedCurriculum();
    
    Horizon.Debug.log("[AITutoring] AI-powered learning terminal initialized");
  }

  private initializeAI(): void {
    // Initialize Hugging Face client with API token
    this.inferenceClient = new InferenceClient(process.env.HUGGINGFACE_API_TOKEN);
    
    // Test AI connection
    this.testAIConnection();
  }

  private async testAIConnection(): Promise<void> {
    try {
      const response = await this.inferenceClient.chatCompletion({
        model: this.chatModel,
        messages: [{ role: "user", content: "Hello, are you ready to help teach TypeScript?" }],
        max_tokens: 50
      });
      
      Horizon.Debug.log("[AITutoring] AI connection established successfully");
    } catch (error) {
      Horizon.Debug.logError("[AITutoring] Failed to connect to AI service:", error);
      this.showAIConnectionError();
    }
  }

  private setupLearningEnvironment(): void {
    this.createMainInterface();
    this.initializeCodeEditor();
    this.setupAIChat();
    this.createProgressTracking();
    
    // Setup event listeners
    this.setupEventListeners();
  }

  private createMainInterface(): void {
    // Main learning interface layout
    const mainContainer = new Horizon.Entity();
    mainContainer.name = "AILearningInterface";
    
    // Create split-screen layout
    this.createSplitScreenLayout(mainContainer);
  }

  private createSplitScreenLayout(container: Horizon.Entity): void {
    // Left side: Code editor and AI chat
    const leftPanel = this.createLeftPanel();
    leftPanel.transform.position = new Horizon.Vec3(-2, 0, 0);
    
    // Right side: Output and progress
    const rightPanel = this.createRightPanel();
    rightPanel.transform.position = new Horizon.Vec3(2, 0, 0);
    
    // Top: Tutorial instructions
    const instructionPanel = this.createInstructionPanel();
    instructionPanel.transform.position = new Horizon.Vec3(0, 3, 0);
  }

  private createLeftPanel(): Horizon.Entity {
    const leftPanel = new Horizon.Entity();
    leftPanel.name = "LeftPanel";
    
    // Code Editor (top half)
    this.codeEditor = leftPanel.addComponent(CodeEditor);
    this.codeEditor.onCodeChanged = this.onCodeChanged.bind(this);
    this.codeEditor.onCodeExecuted = this.onCodeExecuted.bind(this);
    
    // AI Chat Panel (bottom half)
    this.aiChatPanel = leftPanel.addComponent(AIChatPanel);
    this.aiChatPanel.onMessageSent = this.onAIChatMessage.bind(this);
    
    return leftPanel;
  }

  private createRightPanel(): Horizon.Entity {
    const rightPanel = new Horizon.Entity();
    rightPanel.name = "RightPanel";
    
    // Output Panel (top half)
    this.outputPanel = rightPanel.addComponent(OutputPanel);
    
    // Progress Display (bottom half)
    this.progressDisplay = rightPanel.addComponent(ProgressDisplay);
    
    return rightPanel;
  }

  private createInstructionPanel(): Horizon.Entity {
    const instructionPanel = new Horizon.Entity();
    instructionPanel.name = "InstructionPanel";
    
    const instructionText = instructionPanel.addComponent(Horizon.Text);
    instructionText.text = "Welcome to AI-Powered TypeScript Learning!";
    instructionText.fontSize = 0.4;
    instructionText.color = Horizon.Color.white();
    instructionText.alignment = Horizon.TextAlignment.Center;
    
    return instructionPanel;
  }

  private async loadPersonalizedCurriculum(): Promise<void> {
    const playerId = Horizon.Player.getLocal().id;
    const playerHistory = await this.loadPlayerHistory(playerId);
    
    if (playerHistory.length === 0) {
      // New player - start with beginner tutorial
      await this.startTutorial("typescript-basics");
    } else {
      // Returning player - personalized recommendations
      const recommendations = await this.getPersonalizedRecommendations(playerHistory);
      this.showTutorialOptions(recommendations);
    }
  }

  private async startTutorial(tutorialId: string): Promise<void> {
    this.currentTutorial = await this.loadTutorial(tutorialId);
    if (!this.currentTutorial) {
      Horizon.Debug.logError(`[AITutoring] Failed to load tutorial: ${tutorialId}`);
      return;
    }
    
    this.currentStep = 0;
    this.sessionStartTime = Horizon.Time.time;
    this.mistakeCount = 0;
    this.hintsUsed = 0;
    this.codeExecutions = 0;
    
    await this.displayCurrentStep();
    
    // Generate personalized welcome message
    const welcomeMessage = await this.generateWelcomeMessage();
    this.aiChatPanel?.addMessage("AI Tutor", welcomeMessage);
    
    Horizon.Debug.log(`[AITutoring] Started tutorial: ${this.currentTutorial.title}`);
  }

  private async displayCurrentStep(): Promise<void> {
    if (!this.currentTutorial || this.currentStep >= this.currentTutorial.steps.length) {
      await this.onTutorialCompleted();
      return;
    }
    
    const step = this.currentTutorial.steps[this.currentStep];
    
    // Update instruction panel
    this.updateInstructionPanel(step);
    
    // Set initial code if provided
    if (step.code && this.codeEditor) {
      this.codeEditor.setCode(step.code);
    }
    
    // Generate personalized hints based on player history
    this.personalizedHints = await this.generatePersonalizedHints(step);
    
    // Update progress display
    this.progressDisplay?.updateProgress(this.currentStep, this.currentTutorial.steps.length);
    
    // AI provides context and encouragement
    const contextMessage = await this.generateContextMessage(step);
    this.aiChatPanel?.addMessage("AI Tutor", contextMessage);
  }

  private async onCodeChanged(newCode: string): Promise<void> {
    this.userCode = newCode;
    
    // Real-time AI analysis
    const analysis = await this.analyzeCodeInRealTime(newCode);
    
    if (analysis.corrections && analysis.corrections.length > 0) {
      // Show subtle correction hints
      this.showCorrectionHints(analysis.corrections);
    }
    
    if (analysis.suggestions && analysis.suggestions.length > 0) {
      // Update AI chat with suggestions
      this.aiChatPanel?.addSuggestion(analysis.suggestions[0]);
    }
  }

  private async onCodeExecuted(code: string, output: string): Promise<void> {
    this.codeExecutions++;
    
    if (!this.currentTutorial) return;
    
    const currentStep = this.currentTutorial.steps[this.currentStep];
    const isCorrect = this.validateStepCompletion(currentStep, code, output);
    
    if (isCorrect) {
      await this.onStepCompleted();
    } else {
      await this.onStepFailed(code, output);
    }
    
    // Track execution for analytics
    this.trackCodeExecution(code, output, isCorrect);
  }

  private async onStepCompleted(): Promise<void> {
    if (!this.currentTutorial) return;
    
    const step = this.currentTutorial.steps[this.currentStep];
    step.isCompleted = true;
    
    // Generate encouraging AI message
    const encouragementMessage = await this.generateEncouragementMessage();
    this.aiChatPanel?.addMessage("AI Tutor", encouragementMessage);
    
    // Show step completion animation
    this.showStepCompletionEffect();
    
    // Move to next step after delay
    Horizon.Time.setTimeout(async () => {
      this.currentStep++;
      await this.displayCurrentStep();
    }, 2000);
  }

  private async onStepFailed(code: string, output: string): Promise<void> {
    this.mistakeCount++;
    
    if (!this.currentTutorial) return;
    
    const currentStep = this.currentTutorial.steps[this.currentStep];
    
    // Generate personalized help based on the specific mistake
    const helpMessage = await this.generateHelpMessage(currentStep, code, output);
    this.aiChatPanel?.addMessage("AI Tutor", helpMessage);
    
    // Show specific hints based on mistake patterns
    const specificHints = await this.generateSpecificHints(code, output, currentStep);
    this.showHints(specificHints);
    
    // Update mistake counter for adaptive difficulty
    this.adaptDifficultyBasedOnMistakes();
  }

  private async onTutorialCompleted(): Promise<void> {
    if (!this.currentTutorial) return;
    
    const sessionTime = Horizon.Time.time - this.sessionStartTime;
    const completionData: LearningSession = {
      tutorialId: this.currentTutorial.id,
      completionTime: sessionTime,
      mistakeCount: this.mistakeCount,
      hintsUsed: this.hintsUsed,
      codeExecutions: this.codeExecutions,
      timestamp: Date.now()
    };
    
    // Save session data
    this.learningHistory.push(completionData);
    await this.savePlayerProgress();
    
    // Generate completion celebration and next steps
    const completionMessage = await this.generateCompletionMessage(completionData);
    const nextSteps = await this.generateNextStepsRecommendation();
    
    this.aiChatPanel?.addMessage("AI Tutor", completionMessage);
    this.aiChatPanel?.addMessage("AI Tutor", nextSteps);
    
    // Show completion effects
    this.showTutorialCompletionEffect();
    
    // Update global metrics
    Horizon.Events.publish("tutorial_completed", {
      tutorialId: this.currentTutorial.id,
      playerId: Horizon.Player.getLocal().id,
      sessionData: completionData
    });
    
    Horizon.Debug.log(`[AITutoring] Tutorial completed: ${this.currentTutorial.title}`);
  }

  // AI-powered methods using Hugging Face
  private async analyzeCodeInRealTime(code: string): Promise<AIResponse> {
    try {
      const response = await this.inferenceClient.chatCompletion({
        model: this.chatModel,
        messages: [
          {
            role: "system",
            content: "You are a TypeScript tutor. Analyze the code and provide helpful suggestions and corrections. Keep responses brief and encouraging."
          },
          {
            role: "user",
            content: `Analyze this TypeScript code for a beginner: ${code}`
          }
        ],
        max_tokens: 150
      });
      
      const content = response.choices[0].message.content || "";
      
      return {
        content,
        confidence: 0.85,
        suggestions: this.extractSuggestions(content),
        corrections: this.extractCorrections(content)
      };
    } catch (error) {
      Horizon.Debug.logError("[AITutoring] Real-time analysis failed:", error);
      return { content: "", confidence: 0 };
    }
  }

  private async generateWelcomeMessage(): Promise<string> {
    try {
      const response = await this.inferenceClient.chatCompletion({
        model: this.chatModel,
        messages: [
          {
            role: "system",
            content: "You are a friendly AI programming tutor. Create a welcoming message for a new TypeScript student. Be encouraging and set expectations."
          },
          {
            role: "user",
            content: "Generate a welcome message for someone starting to learn TypeScript in a VR environment."
          }
        ],
        max_tokens: 100
      });
      
      return response.choices[0].message.content || "Welcome to TypeScript learning! I'm here to help you every step of the way.";
    } catch (error) {
      return "Welcome to TypeScript learning! I'm your AI tutor and I'm here to help you succeed!";
    }
  }

  private async generatePersonalizedHints(step: TutorialStep): Promise<string[]> {
    try {
      const playerHistory = this.learningHistory.slice(-5); // Last 5 sessions
      const historyContext = this.createHistoryContext(playerHistory);
      
      const response = await this.inferenceClient.chatCompletion({
        model: this.chatModel,
        messages: [
          {
            role: "system",
            content: "You are a personalized TypeScript tutor. Generate 3 helpful hints based on the student's learning history and current step."
          },
          {
            role: "user",
            content: `Student history: ${historyContext}\nCurrent step: ${step.description}\nGenerate 3 personalized hints.`
          }
        ],
        max_tokens: 200
      });
      
      const content = response.choices[0].message.content || "";
      return this.parseHints(content);
    } catch (error) {
      return step.hints || ["Take your time and think through the problem", "Remember the syntax we learned earlier", "Don't hesitate to ask for help!"];
    }
  }

  private async generateHelpMessage(step: TutorialStep, userCode: string, output: string): Promise<string> {
    try {
      const response = await this.inferenceClient.chatCompletion({
        model: this.chatModel,
        messages: [
          {
            role: "system",
            content: "You are a helpful TypeScript tutor. A student made a mistake. Provide encouraging, specific help without giving away the answer."
          },
          {
            role: "user",
            content: `Step: ${step.description}\nStudent code: ${userCode}\nOutput: ${output}\nExpected: ${step.expectedOutput}\nProvide helpful guidance.`
          }
        ],
        max_tokens: 150
      });
      
      return response.choices[0].message.content || "That's not quite right, but you're on the right track! Let me help you figure this out.";
    } catch (error) {
      return "That's not quite right, but don't worry! Every mistake is a learning opportunity. Try again!";
    }
  }

  private async onAIChatMessage(message: string): Promise<void> {
    // Process user question/message to AI
    try {
      const context = this.createCurrentContext();
      
      const response = await this.inferenceClient.chatCompletion({
        model: this.chatModel,
        messages: [
          {
            role: "system",
            content: "You are a TypeScript tutor in a VR learning environment. Answer student questions helpfully and concisely."
          },
          {
            role: "user",
            content: `Context: ${context}\nStudent question: ${message}`
          }
        ],
        max_tokens: 200
      });
      
      const aiResponse = response.choices[0].message.content || "I'm here to help! Could you rephrase your question?";
      this.aiChatPanel?.addMessage("AI Tutor", aiResponse);
    } catch (error) {
      this.aiChatPanel?.addMessage("AI Tutor", "I'm having trouble connecting to my knowledge base right now. Try asking your question again in a moment!");
    }
  }

  // Utility methods
  private validateStepCompletion(step: TutorialStep, code: string, output: string): boolean {
    if (step.validationFunction) {
      return step.validationFunction(code);
    }
    
    if (step.expectedOutput) {
      return output.trim() === step.expectedOutput.trim();
    }
    
    // Basic validation - code compiles without errors
    return !output.includes("Error") && output.length > 0;
  }

  private extractSuggestions(content: string): string[] {
    // Parse AI response for suggestions
    const suggestions: string[] = [];
    const lines = content.split('\n');
    
    lines.forEach(line => {
      if (line.includes('suggest') || line.includes('try') || line.includes('consider')) {
        suggestions.push(line.trim());
      }
    });
    
    return suggestions.slice(0, 3); // Limit to 3 suggestions
  }

  private extractCorrections(content: string): string[] {
    // Parse AI response for corrections
    const corrections: string[] = [];
    const lines = content.split('\n');
    
    lines.forEach(line => {
      if (line.includes('should be') || line.includes('correct') || line.includes('fix')) {
        corrections.push(line.trim());
      }
    });
    
    return corrections.slice(0, 2); // Limit to 2 corrections
  }

  private createHistoryContext(history: LearningSession[]): string {
    return history.map(session => 
      `Tutorial: ${session.tutorialId}, Mistakes: ${session.mistakeCount}, Time: ${session.completionTime}s`
    ).join('; ');
  }

  private createCurrentContext(): string {
    if (!this.currentTutorial) return "No active tutorial";
    
    const step = this.currentTutorial.steps[this.currentStep];
    return `Tutorial: ${this.currentTutorial.title}, Step: ${this.currentStep + 1}/${this.currentTutorial.steps.length}, Current task: ${step.description}`;
  }

  // More utility methods would continue here...
  
  onDestroy(): void {
    // Cleanup AI connections and save progress
    this.savePlayerProgress();
    Horizon.Debug.log("[AITutoring] AI tutoring terminal destroyed");
  }
}

// Supporting interfaces and classes
interface LearningSession {
  tutorialId: string;
  completionTime: number;
  mistakeCount: number;
  hintsUsed: number;
  codeExecutions: number;
  timestamp: number;
}

class CodeEditor extends Horizon.Component {
  public onCodeChanged?: (code: string) => void;
  public onCodeExecuted?: (code: string, output: string) => void;
  
  private currentCode: string = "";
  
  setCode(code: string): void {
    this.currentCode = code;
    // Update visual code editor
  }
  
  // Implementation continues...
}

class OutputPanel extends Horizon.Component {
  // Implementation for output display
}

class AIChatPanel extends Horizon.Component {
  public onMessageSent?: (message: string) => void;
  
  addMessage(sender: string, message: string): void {
    // Add message to chat display
  }
  
  addSuggestion(suggestion: string): void {
    // Add subtle suggestion to UI
  }
}

class ProgressDisplay extends Horizon.Component {
  updateProgress(current: number, total: number): void {
    // Update progress visualization
  }
}

export { AITutoringTerminal, LearningSession, CodeEditor, OutputPanel, AIChatPanel, ProgressDisplay };