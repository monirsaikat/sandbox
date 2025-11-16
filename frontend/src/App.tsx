import './App.css';
import { Palette } from './components/Palette';
import { TestingCanvas } from './components/TestingCanvas';
import { SandboxProvider } from './context/SandboxContext';

function App() {
  return (
    <SandboxProvider>
      <div className="app-shell">
        <main className="layout">
          <Palette />
          <TestingCanvas />
        </main>
      </div>
    </SandboxProvider>
  );
}

export default App;
