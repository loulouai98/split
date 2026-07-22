import type { Metadata } from 'next';
import MenuClientPage from './MenuClientPage';

export const metadata: Metadata = {
  title: "Menu | Lou's Pizza",
  description: 'Browse our full menu of handcrafted pizzas, sides and drinks.',
};

export default function MenuPage() {
  return <MenuClientPage />;
}
