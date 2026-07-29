import { redirect } from 'next/navigation';
import { ORG_SLUG } from '@/mock-data/sidebar-nav';

export default function Home() {
   redirect(`/${ORG_SLUG}/dashboard`);
}
