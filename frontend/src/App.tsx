import { Toaster } from './components/ui/toast';
import { RouterProvider } from 'react-router/dom';
import { router } from './routes';

export default function App() {
  return (
    <>
      <Toaster position="top-center" />
      <RouterProvider router={router} />
    </>
  );
}
