import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { AuthScreen } from './components/AuthScreen';
import { VirtualCursor } from './components/VirtualCursor';

// Suppress specific logs to prevent console spam
const filterLog = (args: any[]) => {
  return args.some(arg => {
    if (typeof arg === 'string') {
      const lower = arg.toLowerCase();
      if (lower.includes('tensorflow lite') || 
          lower.includes('xnnpack') || 
          lower.includes('opengl') ||
          lower.includes('speech recognition error') ||
          lower.includes('network')) {
        return true;
      }
    }
    return false;
  });
};

const originalInfo = console.info;
console.info = function(...args) {
  if (filterLog(args)) return;
  originalInfo.apply(console, args as any);
};

const originalLog = console.log;
console.log = function(...args) {
  if (filterLog(args)) return;
  originalLog.apply(console, args as any);
};

const originalWarn = console.warn;
console.warn = function(...args) {
  if (filterLog(args)) return;
  originalWarn.apply(console, args as any);
};

const originalError = console.error;
console.error = function(...args) {
  if (filterLog(args)) return;
  originalError.apply(console, args as any);
};

const RootComponent = () => {
  const { user } = useAuth();
  
  if (!user) {
    return (
      <>
        <AuthScreen />
        <VirtualCursor />
      </>
    );
  }
  
  return (
    <>
      <App />
      <VirtualCursor />
    </>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <RootComponent />
    </AuthProvider>
  </StrictMode>,
);
