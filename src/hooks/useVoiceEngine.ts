import { useState, useEffect, useRef, useCallback } from 'react';

export interface VoiceCommandLog {
  id: string;
  text: string;
  intent: string;
  status: 'Executed' | 'Blocked' | 'Recognized';
  time: Date;
}

export function useVoiceEngine() {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const [microPermission, setMicroPermission] = useState<boolean | null>(null);
  const [transcript, setTranscript] = useState('');
  const [volumeData, setVolumeData] = useState<number[]>(new Array(10).fill(10));
  const [commandLogs, setCommandLogs] = useState<VoiceCommandLog[]>([]);

  const recognitionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const dataArrayRef = useRef<Uint8Array | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number>(0);

  const isListeningRef = useRef(isListening);
  
  useEffect(() => {
    isListeningRef.current = isListening;
  }, [isListening]);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = true;
    recognitionRef.current.interimResults = true;
    recognitionRef.current.lang = 'en-US';

    recognitionRef.current.onresult = (event: any) => {
      let current = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          const finalTranscript = event.results[i][0].transcript.trim().toLowerCase();
          handleFinalTranscript(finalTranscript);
        } else {
          current += event.results[i][0].transcript;
        }
      }
      if (current) setTranscript(current);
    };

    recognitionRef.current.onerror = (event: any) => {
      if (event.error === 'network' || event.error === 'not-allowed') {
        // silently handled
      } else {
        // Only log unknown errors
        if (event.error !== 'no-speech') {
          console.log("speech log info", event.error);
        }
      }
      
      if (event.error === 'not-allowed') {
         setMicroPermission(false);
         stopListening();
      } else if (event.error === 'network') {
         // Network error often happens when the browser cannot communicate with its speech service.
         setCommandLogs(prev => [
           { id: Date.now().toString(), text: 'Network connection issue with Speech Engine', intent: 'System Info', status: 'Blocked', time: new Date() },
           ...prev
         ].slice(0, 10));
         stopListening();
      }
    };

    recognitionRef.current.onend = () => {
      // Auto-restart if we are supposed to be listening (continuous mode workaround)
      if (isListeningRef.current && recognitionRef.current) {
        try {
          recognitionRef.current.start();
        } catch (e) {
          // ignore
        }
      }
    };

    return () => {
      stopListening();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFinalTranscript = (text: string) => {
    setTranscript(text);
    if (!text) return;

    // Simple NLP / Keyword Matching Engine
    let intent = 'Unknown Data';
    let status: 'Executed' | 'Blocked' | 'Recognized' = 'Recognized';

    if (text.includes('open chrome') || text.includes('browser') || text.includes('open browser')) {
      intent = 'Open Browser';
      status = 'Executed';
      try {
        const newWindow = window.open('https://www.google.com', '_blank', 'noopener,noreferrer');
        if (!newWindow) {
           status = 'Blocked';
           intent = 'Open Browser (Popup Blocked - allow popups)';
        }
      } catch (e) {
        console.error("Failed to open window", e);
        status = 'Blocked';
      }
    } else if (text.includes('open vs code') || text.includes('vscode') || text.includes('open code')) {
      intent = 'Launch VS Code';
      status = 'Executed';
      try {
        const newWindow = window.open('vscode://', '_blank');
        if (!newWindow) {
           status = 'Blocked';
        }
      } catch (e) {
        console.error("Failed to open VS Code", e);
        status = 'Blocked';
      }
    } else if (text.includes('search google') || text.includes('search for')) {
      intent = 'Google Search';
      status = 'Executed';
      const query = text.replace('search google for', '').replace('search google', '').replace('search for', '').trim() || 'AI Dashboard';
      try {
        window.open(`https://www.google.com/search?q=${encodeURIComponent(query)}`, '_blank', 'noopener,noreferrer');
      } catch (e) {
        console.error("Failed to open window", e);
        status = 'Blocked';
      }
    } else if (text.includes('close application') || text.includes('close app')) {
      intent = 'Close Active Application';
      status = 'Blocked'; // Sandbox constraints prevent closing host apps
    } else if (text.includes('open youtube') || text.includes('youtube')) {
      intent = 'Open YouTube';
      status = 'Executed';
      try {
        const newWindow = window.open('https://www.youtube.com', '_blank', 'noopener,noreferrer');
        if (!newWindow) {
           status = 'Blocked';
           intent = 'Open YouTube (Popup Blocked)';
        }
      } catch (e) {
        console.error("Failed to open YouTube", e);
        status = 'Blocked';
      }
    } else if (text.includes('open settings') || text.includes('settings')) {
      intent = 'Open Settings';
      status = 'Executed'; // In real app, this would change state to Settings view
      // We can emit a custom event to navigate to Settings tab
      window.dispatchEvent(new CustomEvent('NAVIGATE_TO', { detail: 'settings' }));
    } else if (text.includes('volume up') || text.includes('increase volume')) {
      intent = 'Increase Volume';
      status = 'Executed';
    } else if (text.includes('volume down') || text.includes('decrease volume')) {
      intent = 'Decrease Volume';
      status = 'Executed';
    } else if (text.includes('play music') || text.includes('play song')) {
      intent = 'Media Play';
      status = 'Executed';
    } else if (text.includes('pause music') || text.includes('stop music')) {
      intent = 'Media Pause';
      status = 'Executed';
    } else if (text.includes('shutdown') || text.includes('turn off')) {
      intent = 'Shutdown PC';
      status = 'Blocked'; // Blocked by security constraints
    } else if (text.includes('hey saasum')) {
      intent = 'Wake Word Detected';
      status = 'Recognized';
    } else {
      if (text.length > 5) {
        intent = 'Dictation Segment';
      } else {
        return; // Ignore very short noise
      }
    }

    setCommandLogs(prev => {
      const newLog: VoiceCommandLog = { 
        id: Date.now().toString() + Math.random(), 
        text, 
        intent, 
        status, 
        time: new Date() 
      };
      const next = [newLog, ...prev];
      return next.slice(0, 10); // Keep last 10 logs
    });
    
    // Clear transcript shortly after final recognition
    setTimeout(() => {
        setTranscript('');
    }, 3000);
  };

  const startListening = async () => {
    if (!isSupported) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      setMicroPermission(true);

      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      audioContextRef.current = new AudioContext();
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 64; // Get low res freq distribution (32 bins)
      
      sourceRef.current = audioContextRef.current.createMediaStreamSource(stream);
      sourceRef.current.connect(analyserRef.current);

      const bufferLength = analyserRef.current.frequencyBinCount;
      dataArrayRef.current = new Uint8Array(bufferLength);

      const updateVolume = () => {
         if (!analyserRef.current || !dataArrayRef.current) return;
         analyserRef.current.getByteFrequencyData(dataArrayRef.current);
         
         // Select 10 distinct bins to visualize
         const newVols = [];
         for(let i=0; i<10; i++) {
             const val = dataArrayRef.current[i * 2] || 0;
             const percent = Math.max(10, (val / 255) * 100);
             newVols.push(percent);
         }
         setVolumeData(newVols);
         animationFrameRef.current = requestAnimationFrame(updateVolume);
      };
      updateVolume();

      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
        } catch(e) {} // ignore if already started
      }
      setIsListening(true);
    } catch (e) {
      console.error("Microphone access denied", e);
      setMicroPermission(false);
    }
  };

  const stopListening = useCallback(() => {
     setIsListening(false);
     if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch(e){}
     }
     if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
     if (streamRef.current) {
         streamRef.current.getTracks().forEach(t => t.stop());
         streamRef.current = null;
     }
     if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
         audioContextRef.current.close();
         audioContextRef.current = null;
     }
     setVolumeData(new Array(10).fill(10));
  }, []);

  return { 
    startListening, 
    stopListening, 
    isListening, 
    isSupported,
    microPermission,
    transcript, 
    volumeData, 
    commandLogs 
  };
}
