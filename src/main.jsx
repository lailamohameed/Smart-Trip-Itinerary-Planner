import { createRoot } from 'react-dom/client';
import App from './App';
import TripProvider from './context/TripProvider';
import ErrorBoundary from './components/ErrorBoundary';
import { worker } from './mocks/browser';
import './index.css';
async function start() {
  try {
    await worker.start({ onUnhandledRequest: 'bypass' });
  }
  catch (error) {
    console.warn('Mock API unavailable:', error);
  }
  createRoot(document.getElementById('root')).render(<ErrorBoundary>
    <TripProvider>
      <App />
    </TripProvider>
  </ErrorBoundary>);
}
start();
