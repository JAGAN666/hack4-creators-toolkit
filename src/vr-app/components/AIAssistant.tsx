/**
 * AI Assistant Component for VR
 * Animated 3D AI character with voice interaction
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Animated,
  VrButton,
  Model,
  Sphere,
  Box,
  PointLight,
  StyleSheet,
  asset
} from 'react-vr';
import { Easing, Animated as ReactAnimated } from 'react-native';

export default class AIAssistant extends React.Component {
  constructor(props) {
    super(props);
    
    this.state = {
      // Animation states
      floatAnimation: new ReactAnimated.Value(0),
      pulseAnimation: new ReactAnimated.Value(1),
      glowAnimation: new ReactAnimated.Value(0),
      
      // AI states
      isThinking: false,
      currentEmotion: 'happy',
      responseHistory: [],
      
      // Voice recognition
      isListening: false,
      speechRecognition: null,
      
      // Visual states
      particlePositions: [],
      hologramOpacity: new ReactAnimated.Value(0.8),
    };

    this.initializeSpeechRecognition = this.initializeSpeechRecognition.bind(this);
    this.startListening = this.startListening.bind(this);
    this.processAIResponse = this.processAIResponse.bind(this);
    this.animateThinking = this.animateThinking.bind(this);
  }

  componentDidMount() {
    this.startAnimations();
    this.initializeSpeechRecognition();
    this.generateParticleField();
  }

  startAnimations() {
    // Floating animation
    ReactAnimated.loop(
      ReactAnimated.sequence([
        ReactAnimated.timing(this.state.floatAnimation, {
          toValue: 1,
          duration: 3000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        ReactAnimated.timing(this.state.floatAnimation, {
          toValue: 0,
          duration: 3000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        })
      ])
    ).start();

    // Pulsing glow animation
    ReactAnimated.loop(
      ReactAnimated.timing(this.state.glowAnimation, {
        toValue: 1,
        duration: 2000,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      })
    ).start();

    // Hologram flicker effect
    ReactAnimated.loop(
      ReactAnimated.sequence([
        ReactAnimated.timing(this.state.hologramOpacity, {
          toValue: 0.6,
          duration: 100,
          useNativeDriver: true,
        }),
        ReactAnimated.timing(this.state.hologramOpacity, {
          toValue: 0.9,
          duration: 100,
          useNativeDriver: true,
        }),
        ReactAnimated.timing(this.state.hologramOpacity, {
          toValue: 0.8,
          duration: 1800,
          useNativeDriver: true,
        })
      ])
    ).start();
  }

  initializeSpeechRecognition() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';
      
      recognition.onresult = (event) => {
        const command = event.results[0][0].transcript;
        console.log('🎤 Voice command received:', command);
        this.props.onVoiceCommand(command);
        this.setState({ isListening: false });
      };
      
      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        this.setState({ isListening: false });
      };
      
      recognition.onend = () => {
        this.setState({ isListening: false });
      };
      
      this.setState({ speechRecognition: recognition });
    }
  }

  startListening() {
    if (this.state.speechRecognition && !this.state.isListening) {
      this.setState({ isListening: true });
      this.state.speechRecognition.start();
      this.animateListening();
    }
  }

  animateListening() {
    ReactAnimated.loop(
      ReactAnimated.sequence([
        ReactAnimated.timing(this.state.pulseAnimation, {
          toValue: 1.2,
          duration: 500,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        ReactAnimated.timing(this.state.pulseAnimation, {
          toValue: 0.8,
          duration: 500,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        })
      ])
    ).start();
  }

  animateThinking() {
    this.setState({ isThinking: true });
    
    // Thinking animation - rotating particles
    ReactAnimated.loop(
      ReactAnimated.timing(this.thinkingRotation, {
        toValue: 1,
        duration: 1000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    // Stop thinking after AI response
    setTimeout(() => {
      this.setState({ isThinking: false });
    }, 2000);
  }

  generateParticleField() {
    const particles = [];
    for (let i = 0; i < 20; i++) {
      particles.push({
        id: i,
        position: [
          (Math.random() - 0.5) * 4,
          (Math.random() - 0.5) * 3,
          (Math.random() - 0.5) * 2
        ],
        size: 0.02 + Math.random() * 0.05,
        speed: 0.5 + Math.random() * 1.5,
        color: `hsl(${180 + Math.random() * 60}, 70%, 60%)`
      });
    }
    this.setState({ particlePositions: particles });
  }

  renderParticleField() {
    return this.state.particlePositions.map(particle => (
      <Sphere
        key={particle.id}
        radius={particle.size}
        style={{
          transform: [
            { translate: particle.position },
            { rotateY: this.state.glowAnimation.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 360]
            })}
          ],
          color: particle.color,
          opacity: 0.6,
        }}
      />
    ));
  }

  renderAIAvatar() {
    const floatY = this.state.floatAnimation.interpolate({
      inputRange: [0, 1],
      outputRange: [0, 0.2]
    });

    return (
      <Animated.View
        style={{
          transform: [
            { translateY: floatY },
            { scale: this.state.pulseAnimation }
          ],
          opacity: this.state.hologramOpacity
        }}
      >
        {/* Main Avatar Body */}
        <Sphere
          radius={0.3}
          style={{
            color: this.state.isListening ? '#00ff88' : '#0088ff',
            opacity: 0.8,
          }}
        />
        
        {/* Avatar Eyes */}
        <Sphere
          radius={0.05}
          style={{
            transform: [{ translate: [-0.1, 0.1, 0.25] }],
            color: '#ffffff',
          }}
        />
        <Sphere
          radius={0.05}
          style={{
            transform: [{ translate: [0.1, 0.1, 0.25] }],
            color: '#ffffff',
          }}
        />
        
        {/* Avatar Mouth - changes based on speaking */}
        <Box
          dimWidth={0.15}
          dimHeight={0.03}
          dimDepth={0.02}
          style={{
            transform: [{ translate: [0, -0.1, 0.25] }],
            color: this.props.isListening ? '#ff4444' : '#ffffff',
          }}
        />
        
        {/* Holographic Scanning Lines */}
        {this.state.isThinking && (
          <View>
            {[...Array(5)].map((_, i) => (
              <Box
                key={i}
                dimWidth={0.7}
                dimHeight={0.02}
                dimDepth={0.02}
                style={{
                  transform: [{ translate: [0, -0.3 + i * 0.15, 0] }],
                  color: '#00ffff',
                  opacity: 0.5,
                }}
              />
            ))}
          </View>
        )}
      </Animated.View>
    );
  }

  renderMessageBubble() {
    return (
      <View style={{ transform: [{ translate: [0, 0.8, 0] }] }}>
        {/* Speech Bubble Background */}
        <Box
          dimWidth={3}
          dimHeight={0.6}
          dimDepth={0.1}
          style={{
            color: 'rgba(0, 40, 80, 0.9)',
            borderRadius: 0.1,
          }}
        />
        
        {/* Message Text */}
        <Text
          style={{
            fontSize: 0.2,
            color: '#ffffff',
            textAlign: 'center',
            fontWeight: '400',
            maxWidth: 2.8,
            transform: [{ translate: [0, 0, 0.06] }],
          }}
        >
          {this.props.message || "Hi! I'm your AI assistant. Try saying 'create a world' or 'help me build'!"}
        </Text>
        
        {/* Voice Wave Visualization */}
        {this.state.isListening && (
          <View style={{ transform: [{ translate: [0, -0.4, 0.06] }] }}>
            {[...Array(10)].map((_, i) => (
              <Box
                key={i}
                dimWidth={0.05}
                dimHeight={0.1 + Math.sin(Date.now() * 0.01 + i) * 0.05}
                dimDepth={0.02}
                style={{
                  transform: [{ translate: [-1 + i * 0.2, 0, 0] }],
                  color: '#00ff88',
                  opacity: 0.8,
                }}
              />
            ))}
          </View>
        )}
      </View>
    );
  }

  renderControlPanel() {
    return (
      <View style={{ transform: [{ translate: [0, -0.8, 0] }] }}>
        {/* Voice Control Button */}
        <VrButton
          style={{ transform: [{ translate: [-0.6, 0, 0] }] }}
          onClick={this.startListening}
        >
          <View style={styles.controlButton}>
            <Text style={styles.buttonText}>
              {this.state.isListening ? '🎤 Listening...' : '🎤 Voice Command'}
            </Text>
          </View>
        </VrButton>
        
        {/* AI Thinking Status */}
        <View style={{ transform: [{ translate: [0.6, 0, 0] }] }}>
          <Box
            dimWidth={1.2}
            dimHeight={0.3}
            dimDepth={0.05}
            style={{
              color: this.state.isThinking ? '#ffaa00' : '#004400',
              opacity: 0.8,
            }}
          />
          <Text
            style={{
              fontSize: 0.15,
              color: '#ffffff',
              textAlign: 'center',
              transform: [{ translate: [0, 0, 0.03] }],
            }}
          >
            {this.state.isThinking ? '🧠 Thinking...' : '✅ Ready'}
          </Text>
        </View>
      </View>
    );
  }

  render() {
    return (
      <View style={{ transform: [{ translate: this.props.position || [0, 0, 0] }] }}>
        {/* Particle Field Background */}
        {this.renderParticleField()}
        
        {/* Point Light for dramatic lighting */}
        <PointLight
          intensity={0.5}
          style={{
            transform: [{ translate: [0, 1, 1] }],
            color: this.state.isListening ? '#00ff88' : '#0088ff'
          }}
        />
        
        {/* Main AI Avatar */}
        {this.renderAIAvatar()}
        
        {/* Message Bubble */}
        {this.renderMessageBubble()}
        
        {/* Control Panel */}
        {this.renderControlPanel()}
        
        {/* Performance Indicators */}
        <View style={{ transform: [{ translate: [2, 0, 0] }] }}>
          <Text style={styles.performanceText}>AI Status: Active</Text>
          <Text style={styles.performanceText}>Voice: {this.state.isListening ? 'Listening' : 'Ready'}</Text>
          <Text style={styles.performanceText}>Model: Llama 3.1 8B</Text>
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  controlButton: {
    backgroundColor: 'rgba(0, 136, 255, 0.8)',
    padding: 0.1,
    borderRadius: 0.05,
    minWidth: 1,
  },
  buttonText: {
    color: 'white',
    fontSize: 0.18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  performanceText: {
    fontSize: 0.12,
    color: '#00ff00',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 0.02,
    marginBottom: 0.02,
  },
});