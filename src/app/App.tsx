import { RouterProvider } from 'react-router';
import { AuthProvider } from '@/app/context/AuthContext';
import { router } from './routes';

export default function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-[#0a0a0a]">
        <RouterProvider router={router} />
      </div>
    </AuthProvider>
  );
}
