import { AppProvider } from './context/AppContext';
import { Layout } from './components/Layout';
import { MeetingInterface } from './components/MeetingInterface';

export function App() {
  return (
    <AppProvider>
      <Layout>
        <MeetingInterface />
      </Layout>
    </AppProvider>
  );
}
