import { redirect } from 'next/navigation';

// Authentication is disabled, so there is no marketing/login step: go straight to the app.
export default function Home() {
  redirect('/dashboard');
}
