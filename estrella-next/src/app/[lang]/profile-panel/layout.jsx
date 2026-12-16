import Panel from '@/views/ProfilePanelPage';
import ClientOnly from '@/components/ClientOnly';

export const metadata = {
  "title": "Mi perfil",
  "robots": {
    "index": false,
    "follow": false
  }
};

export default function Layout({ children }) {
  return (
    <ClientOnly>
      <Panel>{children}</Panel>
    </ClientOnly>
  );
}
