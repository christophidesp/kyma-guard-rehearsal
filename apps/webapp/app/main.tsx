import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, NavLink, Outlet, RouterProvider } from 'react-router-dom';
import './tailwind.css';
import Runs from './routes/runs';
import RunDetail from './routes/run';
import Tasks from './routes/tasks';
import Settings from './routes/settings';

function Shell() {
  const link = ({ isActive }: { isActive: boolean }) => (isActive ? 'block px-3 py-1.5 text-sm text-text-bright bg-background-hover' : 'block px-3 py-1.5 text-sm text-text-dimmed hover:text-text-bright');
  return (
    <div className="flex">
      <nav aria-label="Main" className="h-screen w-48 shrink-0 border-r border-grid-bright bg-background-bright py-3">
        <div className="px-3 pb-3 text-sm font-semibold text-text-bright">Relay</div>
        <NavLink to="/runs" className={link}>Runs</NavLink>
        <NavLink to="/tasks" className={link}>Tasks</NavLink>
        <NavLink to="/settings" className={link}>Settings</NavLink>
      </nav>
      <div className="min-w-0 flex-1"><Outlet /></div>
    </div>
  );
}

const router = createBrowserRouter([{ path: '/', element: <Shell />, children: [
  { index: true, element: <Runs /> }, { path: 'runs', element: <Runs /> }, { path: 'runs/:id', element: <RunDetail /> },
  { path: 'tasks', element: <Tasks /> }, { path: 'settings', element: <Settings /> },
] }]);

createRoot(document.getElementById('root')!).render(<StrictMode><RouterProvider router={router} /></StrictMode>);
