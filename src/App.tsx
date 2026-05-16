import { Toaster } from '@/components/ui/sonner';
import { ApplicantPage } from './pages/ApplicantPage';

function App() {
  return (
    <>
      <ApplicantPage />
      <Toaster richColors position="top-right" />
    </>
  );
}

export default App;
