import { Redirect } from 'expo-router';
import { APP_ROUTES } from '@/navigation/routes';

export default function IndexRedirect() {
  return <Redirect href={APP_ROUTES.tabs.home} />;
}
