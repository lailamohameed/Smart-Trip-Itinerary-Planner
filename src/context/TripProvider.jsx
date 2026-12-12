import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback,
  useMemo,
  useRef
} from 'react';
import tripReducer, { initialState, apply } from './tripReducer';
import { initialTrip } from '../utils/helpers';
import { loadTrip, saveTrip } from '../services/storage';
import { syncTrip } from '../services/api';

const TripContext = createContext(null);

export function useTrip() {
  return useContext(TripContext);
}

function makeChange(type, payload) {
  return {
    type,
    payload,
    id: crypto.randomUUID(),
    at: new Date().toISOString()
  };
}

export default function TripProvider({ children }) {
  const [state, dispatch] = useReducer(tripReducer, null, () => {
    return initialState(initialTrip());
  });
  const busy = useRef(false);

  // Load the saved trip once when the app mounts.
  useEffect(() => {
    try {
      dispatch({ type: 'HYDRATE', saved: loadTrip() });
    } catch {
      dispatch({ type: 'HYDRATE', message: 'Saved data could not be read.' });
    }
  }, []);

  // Save the itinerary and the offline queue after a change.
  useEffect(() => {
    if (!state.hydrated) return;

    try {
      saveTrip({
        trip: state.trip,
        confirmed: state.confirmed,
        pending: state.pending,
        conflict: state.conflict
      });
    } catch {
      console.warn('Local storage is unavailable or full.');
    }
  }, [state]);

  // Components send actions; they never modify global state directly.
  const change = useCallback((type, payload) => {
    dispatch({ type: 'CHANGE', change: makeChange(type, payload) });
  }, []);

  const undo = useCallback(() => {
    dispatch({ type: 'UNDO', change: makeChange() });
  }, []);

  const redo = useCallback(() => {
    dispatch({ type: 'REDO', change: makeChange() });
  }, []);

  const resolve = useCallback(keep => {
    dispatch({ type: 'RESOLVE', keep });
  }, []);

  const notify = useCallback(message => {
    dispatch({ type: 'NOTICE', message });
  }, []);

  // Send one pending action at a time to the mock server.
  const sync = useCallback(async () => {
    if (!state.hydrated || !navigator.onLine) return;
    if (busy.current || state.pending.length === 0 || state.conflict) return;

    const next = state.pending[0];
    busy.current = true;

    try {
      const { status, data } = await syncTrip(state.confirmed, next);

      if (status === 500) {
        dispatch({ type: 'ROLLBACK', id: next.id });
      } else if (status === 409) {
        const local = apply(state.confirmed, next);
        dispatch({
          type: 'CONFLICT',
          conflict: { local, server: data.server }
        });
      } else if (status >= 200 && status < 300) {
        dispatch({ type: 'ACK', id: next.id, trip: data.trip });
      } else {
        notify('Sync unavailable. Changes are queued.');
      }
    } catch {
      notify('Offline or network unavailable. Changes are queued.');
    } finally {
      busy.current = false;
    }
  }, [state.hydrated, state.pending, state.confirmed, state.conflict, notify]);

  // Run on a new change, on reconnect, and every 30 seconds.
  useEffect(() => {
    sync();
    window.addEventListener('online', sync);
    const timer = setInterval(sync, 30000);

    return () => {
      window.removeEventListener('online', sync);
      clearInterval(timer);
    };
  }, [sync]);

  const value = useMemo(() => {
    return { state, change, undo, redo, resolve, notify };
  }, [state, change, undo, redo, resolve, notify]);

  return (
    <TripContext.Provider value={value}>
      {children}
    </TripContext.Provider>
  );
}
