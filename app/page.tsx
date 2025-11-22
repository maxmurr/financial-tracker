// Redirect to cash-flow page by default
import { redirect } from 'next/navigation';

export default function Home() {
  redirect('/cash-flow');
}
