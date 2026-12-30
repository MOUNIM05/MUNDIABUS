import { Button, Page, T } from '@/components/ui-kit';
import { replace } from '@/utils/navigation';
export default function NotFound() { return <Page title="Page introuvable"><T>Ce lien ne correspond à aucune page du réseau.</T><Button title="Retour à l’accueil" onPress={() => replace('/')} /></Page>; }
